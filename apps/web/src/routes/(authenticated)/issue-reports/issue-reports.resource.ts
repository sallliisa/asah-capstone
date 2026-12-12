import { defineResource, type FormFieldContext } from '@southneuhof/loom'
import { z } from 'zod/v4'
import { appDisplayPresets } from '@/configs/display-presets'
import { appInputPresets } from '@/configs/input-presets'
import { api, collectionQueryFields } from '@/framework/api'
import { issueReportRoutes } from '@/framework/routeAccess'
import { permissions } from '@/stores/permissions'

const recordSchema = api.recordSchema('/issue-reports/detail/{id}')
const createSchema = api.bodySchema('POST', '/issue-reports/create')
const loadDetail = api.record('/issue-reports/detail/{id}')
const updateSchema = api.bodySchema('PATCH', '/issue-reports/update/{id}')
const loadRepairs = api.collection('/issue-reports/repair-activities')
const canLink = () => permissions().can(api.permission('GET', '/activities/list'))
const statusOptions = {
  open: { label: 'Open', color: 'info' },
  in_progress: { label: 'In progress', color: 'warning' },
  resolved: { label: 'Resolved', color: 'success' },
} as const
const statusChoices = Object.entries(statusOptions).map(([id, { label }]) => ({ id, name: label }))

export const issueReports = defineResource({
  key: 'issue-reports',
  identity: (record: z.output<typeof recordSchema>) => record.id,
  fields: {
    title: { label: 'Issue', input: appInputPresets.title },
    description: { label: 'Description', input: appInputPresets.description },
    roomName: { label: 'Room' },
    roomId: {
      label: 'Room',
      input: {
        renderer: 'select',
        props: { source: { key: 'rooms', operation: 'issue-report-options', load: api.collection('/issue-reports/rooms') }, pick: 'id', view: 'name' },
      },
    },
    reporterName: { label: 'Reported by' },
    status: {
      label: 'Status',
      display: { renderer: 'chip', props: { options: statusOptions } },
      input: { renderer: 'radio', props: { data: statusChoices, pick: 'id', view: 'name' } },
    },
    activityId: { label: 'Corrective repair' },
    createdAt: { label: 'Reported at', display: appDisplayPresets.createdAt },
  },
  list: {
    ...issueReportRoutes.list,
    querySchema: z.object({ ...collectionQueryFields, status: updateSchema.shape.status.optional() }),
    load: api.collection('/issue-reports/list'),
    columns: ['title', 'roomName', 'reporterName', 'status', 'createdAt'],
  },
  create: {
    ...issueReportRoutes.create,
    schema: createSchema,
    fields: ['roomId', 'title', 'description'],
    submit: (body: z.output<typeof createSchema>) => api.call('POST', '/issue-reports/create', { body }),
  },
  detail: {
    ...issueReportRoutes.detail,
    title: 'Issue Report',
    load: loadDetail,
    fields: ['title', 'roomName', 'reporterName', 'status', 'description', 'createdAt'],
  },
  update: {
    ...issueReportRoutes.update,
    schema: updateSchema,
    fields: {
      status: {},
      activityId: ({ context }: FormFieldContext<z.input<typeof updateSchema>, { reportId: string }>) => ({
        renderer: 'select',
        visible: canLink(),
        props: { source: { key: 'activities', operation: 'corrective-repairs', scope: { reportId: context.reportId }, load: loadRepairs }, pick: 'id', view: 'name', clearable: true },
      }),
    },
    load: loadDetail,
    toDraft: ({ status, activityId }) => ({ status, ...(canLink() && { activityId }) }),
    submit: (body: z.output<typeof updateSchema>, { id }) => api.call('PATCH', '/issue-reports/update/{id}', { params: { path: { id } }, body }),
  },
})
