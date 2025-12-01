import React, { useCallback, useEffect, useState } from "react";
import { Calendar } from "primereact/calendar";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Send, Clock, XCircle, Check, Copy, Download } from "lucide-react";
import "./style.css";
import { getApi, postApi, postApiBlob } from "../service/axioscall";
import { emailReportsApi } from "../service/endpoint";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { useDebounce } from "primereact/hooks";
import { PageLoader } from "./ui/Loader";
import { Tooltip } from "primereact/tooltip";
import { Button } from "./ui/Button";
import { Paginator } from "primereact/paginator";
export const ReportsDashboard = () => {
  const [dateRange, setDateRange] = useState(null);
  const [reportData, setReportData] = useState([]);
  const [reportClickData, setReporClicktData] = useState([]);
  const [visible, setVisible] = useState(false);
  const [inputValue, debouncedValue, setInputValue] = useDebounce("", 400);
  // const [inputModalValue, debouncedModalValue, setInputModalValue] = useDebounce("", 400);
  const [inputModalValue, debouncedModalValue, setInputModalValue] = useDebounce("", 400);
const [selectedBatchId, setSelectedBatchId] = useState(null);
const [modalCurrentPage, setModalCurrentPage] = useState(1);
const modalRows = 5;
const [modalTotalRecords, setModalTotalRecords] = useState(0);

  const [summary, setSummary] = useState({});
  const [filterType, setFilterType] = useState("today");
  const [clickedColumnData, setClickedColumnData] = useState(null);
  const [isDetailedLoading, setIsDetailedLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const rows = 10;
  const [totalRecords, setTotalRecords] = useState(0);
  const filterOptions = [
    { name: "Today", code: "today" },
    { name: "Month", code: "month" },
    { name: "Range", code: "range" },
  ];
  const [downloading, setDownloading] = useState(false);
  const [showDownloadBanner, setShowDownloadBanner] = useState(false);

  const formatDate = (date) => {
    const d = new Date(date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split("T")[0];
  };

  const getTodayRange = () => {
    const today = new Date();
    return { start: formatDate(today), end: formatDate(today) };
  };

  const getMonthRange = () => {
    const m = new Date(dateRange);
    const start = new Date(m.getFullYear(), m.getMonth(), 1);
    const end = new Date(m.getFullYear(), m.getMonth() + 1, 0);
    return { start: formatDate(start), end: formatDate(end) };
  };

  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!text) return;

    navigator.clipboard.writeText(text);
    setCopied(true);

    setTimeout(() => setCopied(false), 1500); 
  };
  const handlePageChange = (event) =>
    setCurrentPage(event.page + 1);
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedValue]);

  const fetchEmailReports = useCallback(async () => {
    try {
      let dateStart = "";
      let dateEnd = "";

      if (filterType === "today") {
        ({ start: dateStart, end: dateEnd } = getTodayRange());
      } else if (filterType === "month" && dateRange) {
        ({ start: dateStart, end: dateEnd } = getMonthRange());
      } else if (filterType === "range" && dateRange?.[0] && dateRange?.[1]) {
        dateStart = formatDate(dateRange[0]);
        dateEnd = formatDate(dateRange[1]);
      } else {
        return;
      }

      const payload = {
        search: debouncedValue,
        searchFields: ["campaignName", "templateName"],
        sortDirection: "DESC",
        page: currentPage,
        limit: rows,
        filters: {
          campaignDate: {
            condition: "BETWEEN",
            value: dateStart,
            value2: dateEnd,
          },
        },
      };

      const { data, pagination } = await postApi(
        emailReportsApi.listEmailReports,
        payload
      );
      setReportData(data?.campaigns || []);
      setSummary(data?.summary || {});
      setTotalRecords(pagination?.totalCount || 1);
    } catch (error) {
      console.error("Error fetching email reports:", error);
    }
  }, [filterType, dateRange, debouncedValue, currentPage]);
  const exportReport = useCallback(async () => {
    setDownloading(true);
    try {
      let dateStart = "";
      let dateEnd = "";

      if (filterType === "today") {
        ({ start: dateStart, end: dateEnd } = getTodayRange());
      } else if (filterType === "month" && dateRange) {
        ({ start: dateStart, end: dateEnd } = getMonthRange());
      } else if (filterType === "range" && dateRange?.[0] && dateRange?.[1]) {
        dateStart = formatDate(dateRange[0]);
        dateEnd = formatDate(dateRange[1]);
      } else {
        return;
      }

      const payload = {
        search: debouncedValue,
        searchFields: ["campaignName", "templateName"],
        page: currentPage,
        limit: rows,
        sort: [{ campaignDate: "desc" }],
        filters: {
          campaignDate: {
            condition: "BETWEEN",
            value: dateStart,
            value2: dateEnd,
          },
        },
      };

      const response = await postApiBlob(
        emailReportsApi?.exportEmailReports,
        payload
      );
      setTotalRecords(response?.pagination?.totalCount || 1);
      const blob = new Blob([response], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Email_Report_${dateStart}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setShowDownloadBanner(true);
      setTimeout(() => setShowDownloadBanner(false), 2500);
    } catch (error) {
      console.error("CSV Export Error:", error);
    } finally {
      setDownloading(false);
    }
  }, [filterType, dateRange, debouncedValue, currentPage]);

  useEffect(() => {
    if (filterType === "today") {
      fetchEmailReports();
    }
  }, [filterType, debouncedValue, currentPage]);

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";

    const d = new Date(dateString);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());

    return d.toISOString().replace("T", " ").split(".")[0];
  };

  useEffect(() => {
    if (filterType !== "today" && dateRange) {
      if (filterType === "range" && (!dateRange[0] || !dateRange[1])) return;
      fetchEmailReports();
    }
  }, [dateRange, debouncedValue, currentPage]);

  const handleFilterChange = (e) => {
    setFilterType(e.value);
    setDateRange(null);
  };

  const visibleColumns = [
    "templateName",
    "campaignName",
    "campaignDate",
    "recipientCount",
    "sentCount",
    "deliveredCount",
    "openCount",
    "clickCount",
    "status",
  ];

  const dataColumns = [
    "email",
    "eventTime",
    "linkUrl",
    "latitude",
    "longitude",
    "ip",
    "country",
    "region",
    "city",
  ];

  const formatHeader = (str) => {
    const renameOnly = {
      ip: "IP Adress",
      recipientCount: "Total Recipients",
      sentCount: "Sent",
      deliveredCount: "Delivered",
      openCount: "Opens",
      clickCount: "Clicks",
      linkUrl: "Click URL",
    };

    if (renameOnly[str]) {
     return renameOnly[str];
    }
    return str.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
  };

  // const handleCountClick = async (row, type) => {
  //   setClickedColumnData(type);
  //   const batchId = row.batchId || row.id || row.campaignId;
  //   setVisible(true);
  //   setIsDetailedLoading(true);

 
    
  //   try {
  //     const url = `${emailReportsApi.fetchEmailReports}?batchId=${batchId}&eventType=${type}`;
  //     const response = await getApi(url);
  //     setReporClicktData(response?.data || []);
  //     if (response) {
  //       setIsDetailedLoading(false);
  //     }
  //   } catch (error) {
  //     setIsDetailedLoading(false);
  //     console.error("Error fetching event details:", error);
  //   } finally {
  //     setIsDetailedLoading(false);
  //   }
  // };












//   const handleCountClick = async (row, type) => {
//   setClickedColumnData(type);
//   const batchId = row.batchId || row.id || row.campaignId;

//   setVisible(true);
//   setIsDetailedLoading(true);

//   const payload = {
//     search: debouncedModalValue,
//     searchFields: ["email"],
//     sortDirection: "DESC",
//     page: 1,
//     limit: 10,
//     filters: {
//       "batch.batchJobId": {
//         condition: "=",
//         value: batchId
//       },
//       eventType: {
//         condition: "=",
//         value: type === "open" ? "open" : "click"
//       }
//     }
//   };

//   try {
//     const response = await postApi(emailReportsApi.fetchEmailReports, payload);
// console.log("response",response)
//     setReporClicktData(response?.data || []);
//     setTotalRecords(response?.pagination?.totalCount || 0);
//   } catch (error) {
//     console.error("Error fetching event details:", error);
//   } finally {
//     setIsDetailedLoading(false);
//   }
// };
const handleCountClick = (row, type) => {
  const batchId = row.batchId || row.id || row.campaignId;

  setSelectedBatchId(batchId);
  setClickedColumnData(type);
  setVisible(true);
  setModalCurrentPage(1);
  setInputModalValue(""); // reset search
};
const fetchModalReports = useCallback(async () => {
  if (!visible || !selectedBatchId || !clickedColumnData) return;

  setIsDetailedLoading(true);

  const payload = {
    search: debouncedModalValue,
    searchFields: ["email"],
    sortDirection: "DESC",
    page: modalCurrentPage,
    limit: modalRows,
    filters: {
      "batch.batchJobId": {
        condition: "=",
        value: selectedBatchId,
      },
      eventType: {
        condition: "=",
        value: clickedColumnData === "open" ? "open" : "click",
      },
    },
  };

  try {
    const response = await postApi(emailReportsApi.fetchEmailReports, payload);
    setReporClicktData(response?.data || []);
    setModalTotalRecords(response?.pagination?.totalCount || 0);
  } finally {
    setIsDetailedLoading(false);
  }
}, [
  visible,
  selectedBatchId,
  clickedColumnData,
  modalCurrentPage,
  debouncedModalValue,
]);
useEffect(() => {
  fetchModalReports();
}, [fetchModalReports]);

  const CopyButton = ({ text }) => {
    const [copied, setCopied] = useState(false);
    const handleCopyClick = () => {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    };
    return (
      <>
       
        {clickedColumnData !== "open" && (
          <Button
            className="copy-url text-gray-600 hover:text-black transition-all cursor-pointer"
            onClick={handleCopyClick}
          >
            {copied ? (
              <Check size={16} className="text-green-600" />
            ) : (
              <Copy size={16} />
            )}
          </Button>
        )}
      </>
    );
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between gap-6 flex-wrap">
        <div className="flex flex-col text-center md:text-left">
          <h1 className="text-xl font-bold text-slate-900">Email Reports</h1>
          <p className="text-slate-500 text-sm">
            Filter by date range, view counts, and inspect messages.
          </p>
        </div>

        <div className="flex gap-3 items-center">
          {filterType === "month" && (
            <Calendar
              value={dateRange}
              onChange={(e) => setDateRange(e.value)}
              view="month"
              dateFormat="mm/yy"
              showIcon
              placeholder="Select Month"
            />
          )}

          {filterType === "range" && (
            <Calendar
              value={dateRange}
              onChange={(e) => setDateRange(e.value)}
              selectionMode="range"
              hideOnRangeSelection
              readOnlyInput
              showIcon
              dateFormat="dd/mm/yy"
              placeholder="Select Date Range"
            />
          )}
          <Dropdown
            value={filterType}
            onChange={handleFilterChange}
            options={filterOptions}
            optionLabel="name"
            optionValue="code"
            placeholder="Filter Type"
            className=""
          />
          <Button
            className="p-button-secondary flex items-center gap-2"
            onClick={exportReport}
            disabled={downloading}
          >
            {downloading ? (
              <span className="loader w-2 h-2 border-2 border-t-transparent rounded-circle animate-spin"></span>
            ) : (
              <Download size={18} />
            )}
            {downloading ? "Downloading..." : "Export"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          {
            icon: Send,
            label: "Total sent",
            color: "green",
            value: summary?.TOTAL_SENT || 0,
          },
          {
            icon: Check,
            label: "Completed Batches",
            color: "yellow",
            value: summary?.COMPLETED || 0,
          },
          {
            icon: Clock,
            label: "Pending ",
            color: "yellow",
            value: summary?.PENDING || 0,
          },
          {
            icon: XCircle,
            label: "Cancelled",
            color: "red",
            value: summary?.CANCELLED || 0,
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className="bg-white shadow-md border border-slate-200 rounded-xl p-6 flex items-center gap-4"
          >
            <div
              className={`bg-${item.color}-100 text-${item.color}-700 p-3 rounded-full`}
            >
              <item.icon size={22} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{item.label}</p>
              <p className="text-3xl font-bold text-slate-900">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="">
        {/* <h2 className="text-lg font-semibold text-slate-800 mb-4">Mails</h2> */}
        <div className="flex items-center mb-4 p-inputgroup w-full max-w-sm">
          <InputText
            className="focus:outline-0 focus:border-0   "
            type="text"
            placeholder="Search..."
            value={inputValue}
            clear
            onChange={(e) => setInputValue(e.target.value)}
          />
          <span className="p-inputgroup-addon">
            <i className="pi pi-search"></i>
          </span>
        </div>
        <DataTable
          value={reportData}
          stripedRows
          scrollable
          scrollHeight="400px"
          style={{ minWidth: "800px", textAlign: "center", overflowX: "auto" }}
        >
          <Column
            header="SL No"
            body={(rowData, options) =>
              (currentPage - 1) * rows + (options.rowIndex + 1)
            }
            className="min-w-[80px]"
          />

          <Tooltip target=".count-tooltip" content="Confirm to proceed" />

          {visibleColumns.map((key) => (
            <Column
              key={key}
              field={key}
              header={formatHeader(key)}
              className={
                key === "templateName" ||
                key === "campaignName" ||
                key === "recipientCount" ||
                key === "campaignDate"
                  ? "min-w-[160px]"
                  : key === "deliveredCount"
                  ? "min-w-[120px]"
                  : "min-w-[80px]"
              }
              body={(rowData) => {
                if (key === "openCount") {
                  return rowData[key] > 0 ? (
                    <button
                      className="text-blue-600 cursor-pointer bg-transparent border-none p-0 count-tooltip"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCountClick(rowData, "open");
                      }}
                    >
                      {rowData[key]}
                    </button>
                  ) : (
                    <span className="text-gray-400">0</span>
                  );
                }

                if (key === "clickCount") {
                  return rowData[key] > 0 ? (
                    <button
                      className="text-purple-600 cursor-pointer bg-transparent border-none p-0 count-tooltip"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCountClick(rowData, "click");
                      }}
                    >
                      {rowData[key]}
                    </button>
                  ) : (
                    <span className="text-gray-400">0</span>
                  );
                }

                return rowData[key] ?? "N/A";
              }}
            />
          ))}
        </DataTable>

        <div className="flex items-center w-ful! justify-end">
          {totalRecords > 0 && totalRecords > rows && (
            <Paginator
              first={(currentPage - 1) * rows}
              rows={rows}
              totalRecords={totalRecords}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>

      <Dialog
        header={clickedColumnData === "open" ? "Open Events" : "Click Events"}
        visible={visible}
        onHide={() => setVisible(false)}
        style={{ width: "85%" }}
      >
        {isDetailedLoading ? (
          <div className="flex items-center justify-center min-h-[200px]">
            <PageLoader />
          </div>
        ) : (
          <>
            <Tooltip target=".copy-url" content="Copy URL" />
   <div className="flex items-center mb-4 p-inputgroup w-full max-w-sm">
          <InputText
            className="focus:outline-0 focus:border-0   "
            type="text"
            placeholder="Search..."
            value={inputModalValue}
            clear
            onChange={(e) => setInputModalValue(e.target.value)}
          />
          <span className="p-inputgroup-addon">
            <i className="pi pi-search"></i>
          </span>
        </div>
            <DataTable
              value={reportClickData}
              stripedRows
              scrollable
              scrollHeight="450px"
              style={{ minWidth: "900px" }}
            >
              {/* <Column
                header="SL No"
                body={(rowData, options) => options.rowIndex + 1}
                // style={{ width: "60px", textAlign: "center" }}
                className="min-w-[80px]"
              /> */}
                <Column
            header="SL No"
            body={(rowData, options) =>
              ( modalCurrentPage- 1) * modalRows + (options.rowIndex + 1)
            }
            style={{ width: "60px", textAlign: "center" }}
                className="min-w-[80px]"
            // className="min-w-[80px]"
          />

              {dataColumns
                .filter((key) =>
                  clickedColumnData === "open" ? key !== "linkUrl" : true
                )
                .map((key) => (
                  <Column
                    key={key}
                    header={formatHeader(key)}
                    className={
                      key === "linkUrl" || key === "email" 
                        ? "min-w-[240px]"
                        : 
                          key === "city" ||
                          key === "eventTime"
                        ? "min-w-[180px]"
                        : "min-w-[140px]"
                    }
                    body={(row) => {
                      if (key === "linkUrl") {
                        const link = row[key] ?? "";
                        const truncated =
                          link.length > 25 ? link.slice(0, 25) + "..." : link;

                        return (
                          <div className="flex items-center gap-2 truncate max-w-[300px]">
                            <a
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 underline truncate"
                              title={link}
                            >
                              {truncated}
                            </a>

                            {clickedColumnData === "click" && (
                              <CopyButton text={link} />
                            )}
                          </div>
                        );
                      }

                      if (key === "eventTime") {
                        return formatDateTime(row[key]);
                      }

                      return row[key] ?? "N/A";
                    }}
                  />
                ))}
            </DataTable>
              <div className="flex items-center w-ful! justify-end">
          {modalTotalRecords > 0 && modalTotalRecords > modalRows && (
          <Paginator
  first={(modalCurrentPage - 1) * modalRows}
  rows={modalRows}
  totalRecords={modalTotalRecords}
  onPageChange={(e) => setModalCurrentPage(e.page + 1)}
/>

          )}
        </div>
          </>
        )}
      </Dialog>
    </div>
  );
};
