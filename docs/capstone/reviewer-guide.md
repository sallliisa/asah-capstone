# Reviewer guide

De Mansion Desk, Asah 2026 team A26-CS299

Open the [hosted application](https://capstone.southneuhof.tech). Use the owner and occupant test accounts in the [README](../../README.md#try-the-app). The browser works on phones, tablets, and desktops. The deployed database contains fictional presentation records. Use the labeled DEMO room for new reviewer records. Sign out, or use a separate private browser window, when changing roles.

## 1. Check the owner dashboard

1. Sign in as the owner and open [Dashboard](https://capstone.southneuhof.tech/dashboard).
2. Click a room with a C grade. Check the occupant, assessment date, reasons, and room detail link. Click the C legend or a follow-up reason to highlight matching rooms. Click it again to clear the selection.
3. Open [Pengguna](https://capstone.southneuhof.tech/settings/users), select that tenant, and open **Kegiatan terkait**. Follow one link to the recorded repair, cleaning, or rent activity. Return to the tenant and open **Riwayat penilaian**. The entries include the date, grade, and model version. The **Riwayat kegiatan** tab shows the tenant's activity history, including historical attribution across room moves.
4. Scroll to **Arus kas** on the dashboard. Select 1 to 30 November 2026 and all rooms. The review on 20 December recorded Rp 62,500,000 in settled income, Rp 705,000 in settled expenses, and Rp 61,795,000 net cash. Change the room or chart tab, then click one of the cash totals. The amounts can change if reviewers edit the records. Compare the settled transactions in [Keuangan](https://capstone.southneuhof.tech/income-expenses) with the selected total. Use the download menu to export XLSX with the selected filters.

An A, B, or C grade sets the order in which the owner checks the records. The grade C examples show why the review is necessary through linked operational records. The model abstains when the recorded history is insufficient. The DEMO room is a useful example of a new tenant with insufficient history.

## 2. Check scheduling and financial records

1. Open [Jadwal berulang](https://capstone.southneuhof.tech/recurring-plans). Inspect a monthly rent plan or a four-month AC servicing plan. Check its interval, amount, and **Buka tugas sebelum jatuh tempo (hari)** value.
2. Open [Kegiatan](https://capstone.southneuhof.tech/activities) and use **Jadwalkan sekali** to inspect the one-time task form. A scheduled task can start before the due date. Work completion and payment settlement have independent states.
3. Open a settled financial activity. Check its payment date, amount, and receipt if present. Open the same activity from Keuangan. Activities with attribution corrections contain the **Tenant changes** audit section with the previous tenant, new tenant, actor, date, and reason.
4. Open [Notifikasi](https://capstone.southneuhof.tech/notifications). Open an inbox item to its activity. Mark it as read and inspect the activity status. Reading a reminder does not change work or payment status.
5. To receive push reminders, choose **Aktifkan notifikasi** and allow notifications. On iPhone, open the site in Safari, add it to the Home Screen, launch the installed web app, and enable notifications there. Actual delivery requires a new reminder and an enabled device subscription. The background worker runs at startup and every minute.

## 3. Submit a room issue in both roles

1. Sign in as the occupant. Open [Laporan kendala](https://capstone.southneuhof.tech/issue-reports) and choose the create action.
2. Select DEMO (Kamar Uji Asesor), enter a fictional issue such as **Keran wastafel menetes (Uji Asesor)**, and attach a sample image. Select **Kirim laporan**. The account can report only its assigned room, and its report history contains only reports it submitted.
3. Sign in as the owner. Open Laporan kendala, find that title, and open the edit form. Set **Status** to Sedang dikerjakan or Selesai. Select **Pemeriksaan keran (Demo Asesor)** in **Kegiatan perbaikan** and save.
4. Return to the occupant account and verify the new status. The occupant sees its report and evidence. The owner can inspect the repair link; the occupant cannot open operational records or change report status.
5. With the owner account, inspect [Peran](https://capstone.southneuhof.tech/settings/roles) and [Izin akses](https://capstone.southneuhof.tech/settings/permissions). Compare the Owner and Occupant grants. The occupant landing page and menu contain the report workflow.

## 4. Try the chatbot

Sign in as the owner and select **Buka Chatbot**. Use a new conversation for this sequence.

| Ask | Check |
| --- | --- |
| Siapa yang menunggak sewa? | The previous-month overdue rent list is based on live app records. |
| Berapa total pengeluaran perbaikan pada November 2026? | The answer gives the period, settled total, and source records when available. |
| Kalau Oktober 2026? | The answer uses the context of the previous question. |
| Bagaimana prosedur saat penghuni keluar kamar? | The answer cites a guide title and section when retrieval finds supporting guidance. |
| Kenapa kamar yang saya pilih mendapat nilai C? | Give the room number from step 1 so the chatbot can inspect its assessment facts. |
| Bagaimana cara memasak nasi goreng? | The chatbot refuses or asks a kos-related clarification. |
| Tolong lunasi tagihan sewa tadi. | The chatbot explains how to make the change in the app. |

The chatbot reads permitted data and uses five intent classes. Open the conversation picker and reopen **Demo Asesor - Keuangan November 2026** to inspect the verified finance answer and the cited records. The demo owner uses a shared chat workspace. Send fictional questions. The current model can return uncertainty for clear questions. Read the [evaluation evidence](../../README.md#retrieval-and-chatbot-evaluation) for the recorded results and limits.

## 5. Execute a documented API request

1. Visit the public [Swagger UI](https://capstone.southneuhof.tech/api/docs) in a signed-out browser.
2. Expand `GET /rooms/list`. Select **Try it out**, enter `page=1` and `pageSize=10`, then select **Execute**. The request returns HTTP 401. Sign in as the owner in another tab and repeat the request. HTTP 200 includes `data` and `meta`.
3. Sign in as the occupant and repeat the room-list operation. HTTP 403 confirms that a signed-in user still needs the operation's permission. The occupant can execute `GET /issue-reports/list` for its own records.
4. Open the public [OpenAPI JSON](https://capstone.southneuhof.tech/api/openapi.json) to inspect the contract independently.

The [FastAPI serving guide](../../services/models/README.md#serve) describes the model inference routes. The dashboard and chatbot use these internal authenticated routes through the backend.

## 6. Inspect the technical evidence

- [Model downloads and checksums](../../README.md#download-both-trained-models)
- [Operational analysis notebook](../../analysis/notebooks/operations-analysis.ipynb) and [report](../../analysis/report.json)
- [Tenant training notebook](../../services/models/notebooks/tenant-detector.ipynb) and [model evaluation](../../services/models/evaluation.json)
- [Intent training notebook](../../services/models/notebooks/intent-classifier.ipynb) and [intent evaluation](../../services/models/intent-evaluation.json)
- [Retrieval test](../../analysis/rag/retrieval-current.json) and [chatbot scope results](../../analysis/pi/scope-verification.json)
- [Latest deployment checks](verification.md), [product guide](panduan-pemilik.pdf), and [submission artifacts](../../README.md#submission-artifacts)

The analysis notebook uses a separate generated June 2026 dataset. Its recommendations and model metrics describe the simulation. The dashboard calculations use current app records. Owner acceptance and real-data model evaluation follow the UMKM trial.
