import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  Plus,
  Search,
  FileText,
  MoreVertical,
  Copy,
  Edit2,
  Trash,
  Eye,
  X,
  EyeOffIcon,
} from "lucide-react";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { FormRow } from "./ui/FormRow";
import { Editor } from "primereact/editor";
import { deleteApi, getApi, postApi, putApi } from "../service/axioscall";
import { templateApi } from "../service/endpoint";
import { toast } from "react-toastify";
import { useFormValidation } from "../hooks/useFormValidation";
import { useDebounce } from "primereact/hooks";
import DOMPurify from "dompurify";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Paginator } from "primereact/paginator";
import { InputText } from "primereact/inputtext";
import { PageLoader } from "./ui/Loader";
import { dummyHtml } from "../../test";
import { InputSwitch } from "primereact/inputswitch";
import { InputTextarea } from "primereact/inputtextarea";
import { Tooltip } from 'primereact/tooltip';
const TEMPLATE_FORM_CONFIG = [
  {
    name: "name",
    label: "Template Name",
    type: "text",
    placeholder: "Enter template name",
    required: true,
  },
  {
    name: "subject",
    label: "Subject",
    type: "text",
    placeholder: "Enter email subject",
    required: true,
  },
];

export const TemplateManager = () => {
  const [templates, setTemplates] = useState([]);

  const [previewOpen, setPreviewOpen] = useState(false);

  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const rows = 10;
  const [totalRecords, setTotalRecords] = useState(0);
  const [inputValue, debouncedValue, setInputValue] = useDebounce("", 400);
  const [selectedTemplateData, setSelectedTemplateData] = useState(null);

  const [modalLoading, setModalLoading] = useState(false);
  const [showSidePreview, setShowSidePreview] = useState(false);
  const [checked, setChecked] = useState(false);

  const [richEditorText, setRichEditorText] = useState("");
  const [html, setHtml] = useState("");
  
  const [values, setValues] = useState({
    id: null,
    name: "",
    subject: "",
    body: "",
    // body: dummyHtml,
  });

  const customValidations = useMemo(
    () => ({
      name: (value) =>
        value.length < 3 ? "Name must be at least 3 characters" : undefined,
      subject: (value) =>
        value.length < 5 ? "Subject must be at least 5 characters" : undefined,
    }),
    []
  );
  const handlePageChange = (event) => setCurrentPage(event.page + 1);
  useEffect(() => {
    console.log("templatestemplates", templates);
  }, [templates]);

  const listTemplates = useCallback(async () => {
    setPageLoading(true);
    const payload = {
      search: debouncedValue,
      searchFields: ["name", "subject"],
      sort: [{ createdOn: "desc" }],
      sortDirection: "DESC",
      page: currentPage,
      limit: 10,
      filters: {
        isDeleted: { condition: "=", value: false },
      },
    };

    try {
      const { data, pagination } = await postApi(
        templateApi.listTemplates,
        payload
      );

      setTemplates(data);

      setTotalRecords(pagination?.totalCount || 1);
    } catch (error) {
      console.error("Error fetching templates:", error);
      setPageLoading(false);
    } finally {
      setPageLoading(false);
    }
  }, [currentPage, debouncedValue]);

  useEffect(() => {
    listTemplates();
  }, [listTemplates]);

  const sanitizeHtml = (html) => {
    if (!html) return "";
    return DOMPurify.sanitize(html, {
      FORBID_TAGS: ["script", "style"],
      FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover"], // basic extra protection
    });
  };

  const { errors, validate, clearError } = useFormValidation(
    TEMPLATE_FORM_CONFIG,
    customValidations
  );

  const handleChange = (field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    clearError(field);
  };

  const handleCreate = async () => {
    // if (!validate(values, "")) return;

    if (!validate(values, "template-form")) return;
    setLoading(true);

    try {
      let response;
      console.log("dummyHtml", dummyHtml);
      if (values?.id) {
        response = await putApi(
          `${templateApi.updateTemplates}/${values.id}`,
          values
        );
      } else {
        response = await postApi(templateApi.createTemplates, values);
      }

      if (response) {
        await listTemplates();
        setValues({
          id: null,
          name: "",
          subject: "",
          body: "",
        });
      }
    } catch (error) {
      console.error("Failed to save template", error);
    } finally {
      setLoading(false);
      setIsCreating(false);
    }
  };

  const hanldeDelete = async (id) => {
    try {
      const response = await deleteApi(`${templateApi.deleteTemplate}/${id}`);

      if (response) {
        await listTemplates();
      }
    } catch (error) {
      console.error("Failed to delete template", error);
    }
  };

const handleUpdate =async (value) => {
  setIsCreating(true);
  setChecked(false);
   try {
      const { data } = await getApi(
        `${templateApi.viewTemplates}/${value?.id}`
      );
console.log("dataaa",data)
       setValues({
    id: data?.id,
    name: data?.name,
    subject: data?.subject,
    body: data?.body,   
  });
      
    } catch (error) {
      console.error("Failed to view template", error);
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  setRichEditorText(value?.body);


};

  const handleView = async (value) => {
    setPreviewOpen(true);
    setModalLoading(true);
    try {
      const { data } = await getApi(
        `${templateApi.viewTemplates}/${value?.id}`
      );

      if (data) {
        setSelectedTemplateData(data);
        setModalLoading(false);
      }
    } catch (error) {
      console.error("Failed to view template", error);
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  };

  const accept = (id) => {
    hanldeDelete(id);
  };

  const reject = () => {
    console.log("rejected");
  };

  const confirm = (position, id) => {
    confirmDialog({
      message: "Do you want to delete this record?",
      header: "Delete Confirmation",
      icon: "pi pi-info-circle",
      position,
      accept: () => accept(id),
      reject,
    });
  };

const handleRadioSwitch = (e) => {
  setChecked(e.value);
  if(!values?.id) {
    setValues({
     
      body: "",
    });
  }
};


  if (pageLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Email Templates</h1>
          <p className="text-slate-500">Manage and reuse your email layouts.</p>
        </div>
        <Button icon={<Plus size={18} />} onClick={() => setIsCreating(true)}>
          New Template
        </Button>
      </div>

      <div className="card flex flex-column md:flex-row gap-3 w-100">
        <div className="p-inputgroup flex-1 h-10">
          <InputText
            className="focus:outline-0 focus:border-0 "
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
      </div>

      {templates.length === 0 ? (
        <div className="flex items-center justify-center h-64 w-full text-slate-500">
          <p>No templates found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <div
              key={template.id}
              className="group bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-5 flex flex-col h-full relative"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <FileText size={24} />
                </div>
              </div>

              <h3 className="font-semibold text-slate-900 mb-1">
                {template.name}
              </h3>

              <p className="text-sm text-slate-500 mb-4 line-clamp-2">
                {template.subject}
              </p>

              <div className="mt-auto flex items-center justify-end pt-4 border-t border-slate-100">
                <div className="flex gap-2 transition-opacity">
                  <button
                    className="p-1 text-slate-400 hover:text-indigo-600"
                    title="View"
                    onClick={() => handleView(template)}
                  >
                    <Eye size={16} />
                  </button>

                  <button
                    className="p-1 text-slate-400 hover:text-indigo-600"
                    title="Edit"
                    onClick={() => handleUpdate(template)}
                  >
                    <Edit2 size={16} />
                  </button>

                  <button
                    className="p-1 text-slate-400 hover:text-red-600"
                    title="Delete"
                    onClick={() => confirm("center", template?.id)}
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-end">
        {totalRecords > 0 && totalRecords > rows && (
          <Paginator
            first={(currentPage - 1) * rows}
            rows={10}
            totalRecords={totalRecords}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      {isCreating && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm p-4">
          <div
            className={`flex gap-4 transition-all duration-300 w-full ${
              showSidePreview ? "justify-start" : "justify-center"
            }`}
          >
            <div>
              
            </div>
            <Card
              className="w-full max-w-2xl transition-all duration-300"
              title={
                <div className="flex justify-between items-center w-full">
                  <span>
                    {values?.id ? "Update Template" : "Create Template"}
                  </span>


{!showSidePreview && (
  <Button
    className="flex items-center gap-2 text-sm font-medium px-2 py-1 text-gray-700 mb-1 btn-sm
               focus:outline-none! focus:ring-0! ring-0! border-none"
    size="small"
    onClick={() => setShowSidePreview(true)}
  >
    Show Preview
  </Button>
)}


                </div>
              }
            >
              <div className="space-y-4">
                {TEMPLATE_FORM_CONFIG.map((field) => (
                  <FormRow
                    key={field.name}
                    field={field}
                    value={values[field.name]}
                    onChange={(val) => handleChange(field.name, val)}
                    error={errors["template-form"]?.[field.name]}
                  />
                ))}

                {/* Editor + (Preview moved outside) */}
                <div>
                  <div className="flex items-center justify-between">

                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Body 
                  </label>
                  <div className="flex items-center gap-3">

                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Switch to Editor
                  </label>
                  {/* <Button>Paste Code</Button> */}
                   <InputSwitch className="mb-2 h-6!" checked={checked} 
                   onChange={handleRadioSwitch}
                  //  onChange={(e) => setChecked(e.value)} 
                   />
                  </div>
                  </div>
                  {
                    checked?(
                      <>
                      
                              <Editor
                  value={values.body}
                  onTextChange={(e) => handleChange("body", e.htmlValue)}
                  style={{ height: "200px" }}
                  placeholder='Enter email body...'
                />
                  
                      </>
                    ):(
                  
                    <InputTextarea rows={10} className="w-full"
                      placeholder="Paste Your HTML Code Here...."
                   value={values.body}  
                      onChange={(e) =>
                     setValues((prev) => ({
                       ...prev,
                       body: e.target.value,
                     }))
                   }
                 /> 
                    )
                  }
                 
                
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setChecked(false);
                      setIsCreating(false);
                      setShowSidePreview(false);
                      if (errors["template-form"]) {
                        errors["template-form"].name = "";
                        errors["template-form"].subject = "";
                      }
                      setValues({ name: "", subject: "", body: "" });
                    }}
                  >
                    Cancel
                  </Button>

                  <Button onClick={handleCreate} loading={loading}>
                    {values?.id ? "Update Template" : "Create Template"}
                  </Button>
                
                </div>
              </div>
            </Card>

{showSidePreview && (
  <div className="w-2/3 h-[87vh] bg-white rounded-xl shadow-lg border border-gray-200 p-6 
                  transition-all duration-300 flex flex-col">

    {/* Header */}
    <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-4">

    <h3 className="text-lg font-semibold text-gray-800 ">
      Live Preview
    </h3>
      <Button className="cursor-pointer" size="small" onClick={()=>setShowSidePreview(false)}><X/></Button>
    </div>

    {/* Email Header Fields */}
    <div className="space-y-4">

   

      {/* Subject */}
      <div>
        <label className="text-sm font-medium text-gray-600">Subject</label>
        <input
          readOnly
          value={values?.subject || ""}
          className="w-full border-0 border-b border-gray-300 bg-gray-50 rounded-none 
                     focus:ring-0 focus:outline-none text-gray-800 px-1 py-1"
        />
      </div>
    </div>

    {/* Body Preview */}
    <div className="mt-6 flex flex-col flex-1 overflow-hidden">
      <label className="text-sm font-medium text-gray-600 mb-2">Email Body</label>

      {/* <div
        className="rounded-lg p-5 bg-gray-50 border border-gray-300 shadow-inner 
                   overflow-y-auto flex-1 whitespace-normal break-words prose prose-sm max-w-none"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(values.body) }}
      /> */}
            <iframe
  ref={(iframe) => {
    if (!iframe) return;

    iframe.onload = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;

      doc.open();
      const html = `
        <html>
          <head>
            <style>
              body {
                word-wrap: break-word;
                overflow-wrap: break-word;
                white-space: normal;
                margin: 0;
                padding: 20px;
                font-family: Arial, sans-serif;
                font-size: 15px;
                color: #333;
                line-height: 1.6;
              }
              * { max-width: 100%; }
            </style>
          </head>
          <body>
            ${values.body || selectedTemplateData?.body || "<p>(No content)</p>"}
          </body>
        </html>
      `;
      doc.write(html);
      doc.close();

      setTimeout(() => {
        const contentHeight = doc.body?.scrollHeight || 300;
        const maxHeight = window.innerHeight * 10.7;
        iframe.style.height = Math.min(contentHeight, maxHeight) + "px";
      }, 50);
    };

    // trigger reload to fire onLoad event
    iframe.src = "about:blank";
  }}
  className="w-full max-h-[70vh] h-auto hide-scrollbar bg-white"
  style={{ border: "none" }}
  title="email-preview"
/>

    </div>

  </div>
)}


          </div>
        </div>
      )}
   {previewOpen && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="w-[55%] max-h-[80vh]  hide-scrollbar overflow-y-auto bg-white rounded-sm shadow-2xl border border-gray-200">

      {modalLoading ? (
        <PageLoader />
      ) : (
        <>
          {/* Header */}
          <div className="flex items-center justify-between border-b px-6 py-4 bg-gray-50 rounded-t-xl">
            <h2 className="text-lg font-semibold text-gray-800">
              Email Preview
            </h2>

            <button
              onClick={() => setPreviewOpen(false)}
              className="p-2 rounded-md hover:bg-gray-200 transition"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          {/* Subject */}
          <div className="px-6 py-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject
            </label>

            <input
              readOnly
              value={selectedTemplateData?.subject}
              className="w-full px-3 py-2 text-gray-800 border border-gray-300 rounded-md bg-gray-100 focus:ring-0 focus:outline-none"
            />
          </div>

       
          <div className="px-6 pb-6">
            <div className="text-sm font-medium text-gray-700 mb-2">
              Email Body
            </div>

            <div className=" rounded-lg overflow-hidden shadow-sm">
            <iframe
  ref={(iframe) => {
    if (!iframe) return;

    iframe.onload = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;

      doc.open();
      const html = `
        <html>
          <head>
            <style>
              body {
                word-wrap: break-word;
                overflow-wrap: break-word;
                white-space: normal;
                margin: 0;
                padding: 20px;
                font-family: Arial, sans-serif;
                font-size: 15px;
                color: #333;
                line-height: 1.6;
              }
              * { max-width: 100%; }
            </style>
          </head>
          <body>
            ${values.body || selectedTemplateData?.body || "<p>(No content)</p>"}
          </body>
        </html>
      `;
      doc.write(html);
      doc.close();

      setTimeout(() => {
        const contentHeight = doc.body?.scrollHeight || 300;
        const maxHeight = window.innerHeight * 0.7;
        iframe.style.height = Math.min(contentHeight, maxHeight) + "px";
      }, 50);
    };

    // trigger reload to fire onLoad event
    iframe.src = "about:blank";
  }}
  className="w-full max-h-[70vh] h-auto hide-scrollbar bg-white"
  style={{ border: "none" }}
  title="email-preview"
/>

            </div>
          </div>
        </>
      )}
    </div>
  </div>
)}

    </div>
  );
};
