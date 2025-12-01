import React, { useCallback, useEffect, useState } from "react";
import { Send, Eye, X, Download } from "lucide-react";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { FormRow } from "./ui/FormRow";
import { useFormValidation } from "../hooks/useFormValidation";
import { Editor } from "primereact/editor";
import { Dropdown } from "primereact/dropdown";
import { templateApi } from "../service/endpoint";
import { getApi, getApiBlob, postApi, postApiBlob, postApiBlobMultipart } from "../service/axioscall";
import { InputText } from "primereact/inputtext";

export const EmailCompose = () => {
  const [values, setValues] = useState({
    recipients: null,
    template: "",
    subject: "",
    body: "",
  });
  console.log("valuesvalues",values)
const [recipientFileKey, setRecipientFileKey] = useState(Date.now());
  const [templateList, setTemplateList] = useState([]); 
  const [dropdownOptions, setDropdownOptions] = useState([]); 
  const [selectedTemplateData, setSelectedTemplateData] = useState(null); 
  const [recipientCount, setRecipientCount] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const BULK_EMAIL_CONFIG = [
 
       {
      name: "recipients",
      label: "Choose file",
      type: "file",
      required: true,
    },
       {
      name: "campaignName",
      label: "Campaign Name",
      type: "text",
      required: true,
    },
    {
      name: "template",
      label: "Template",
      type: "file",
      required: true,
    },

  ];

  const { errors, validate, clearError } = useFormValidation(BULK_EMAIL_CONFIG);

  const listTemplates = useCallback(async () => {
    try {
      const {data:res} = await getApi(templateApi?.listTemplatesOptions);

      setTemplateList(res);

      const options = res.map((item) => ({
        label: item.name,
        value: item.id,
      }));

      setDropdownOptions(options);
    } catch (error) {
      console.error("Error fetching templates:", error);
    }
  }, []);

  useEffect(() => {
    listTemplates();
  }, []);


  const handleValueChange = (field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    clearError("bulk-compose", field);


    if (field === "template") {
      const selected = templateList.find((t) => t.id === val);
      setSelectedTemplateData(selected || null);
    }


    if (field === "recipients" && val instanceof File) {
      const randomCount = Math.floor(Math.random() * 500) + 50;
      setRecipientCount(randomCount);
    }

    if (field === "recipients" && !val) {
      setRecipientCount(0);
    }
  };

const handleSend = async () => {
  if (!validate(values, "bulk-compose")) return;

  setIsSending(true);

  try {
    const formData = new FormData();
    formData.append("file", values.recipients);
    formData.append("campaignName", values.campaignName);
    formData.append("templateId", values.template);
    formData.append("subject", values.subject || "");
    formData.append("body", values.body || "");

    const response = await postApiBlobMultipart(
      templateApi.uploadFile,
      formData
    );
   
if (response) {

  setValues({
    recipients: null,
    template: "",
    subject: "",
    body: "",
    campaignName: "",
  });


  setRecipientFileKey(Date.now());


  setSelectedTemplateData(null);
  setRecipientCount(0);
  clearError("bulk-compose");
  setPreviewOpen(false);
}

    

  } catch (error) {
    console.error("Send Error", error);
   
  } finally {
    setIsSending(false);
  }
};



  const handlePreview = () => {

    setPreviewOpen(true);
  };

const handleDownloadCsv = async () => {
  try {
    const blob = await getApiBlob(templateApi.csvDownload);

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "templates.csv";
    link.click();

    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("CSV Download Error:", error);
  }
};

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">

      <Card  className="shadow-sm">
      <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-gray-600">
            1 Upload Recipients (CSV)
          </h2>
         <Button onClick={handleDownloadCsv} className="flex items-center gap-2 cursor-pointer bg-blue-100 text-blue-800 hover:bg-blue-200">
          <span>
            <Download size={16} className="inline mr-2" />
          </span>
            Download Sample CSV
         </Button>
      </div>
        <div className="pt-2">
          <FormRow
          key={recipientFileKey}  
            field={BULK_EMAIL_CONFIG[0]}
            value={values.recipients}
            onChange={(val) => handleValueChange("recipients", val)}
            error={errors["bulk-compose"]?.recipients}
          />
        </div>
      </Card>

   
      <Card title="2 Template & Subject" className="shadow-sm">
        <div className="space-y-6">

         
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
            Campaign Name
            </label>

            <InputText
              type="text"
              value={values.campaignName}
        
        
              onChange={(e) => handleValueChange("campaignName", e.target.value)}
              placeholder="Give your campaign a unique name to reference later"
              className="w-full"
              filter           
              showClear        
            />

            {errors["bulk-compose"]?.campaignName && (
              <p className="text-red-500 text-sm">
                {errors["bulk-compose"]?.campaignName}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Template
            </label>

            <Dropdown
              value={values.template}
              options={dropdownOptions}
              onChange={(e) => handleValueChange("template", e.value)}
              placeholder="Choose a template"
              className="w-full"
              filter           
              showClear={values.template}        
            />

            {errors["bulk-compose"]?.template && (
              <p className="text-red-500 text-sm">
                {errors["bulk-compose"]?.template}
              </p>
            )}
          </div>

          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject (optional)
            </label>
            <input
              type="text"
              value={values.subject}
              onChange={(e) => handleValueChange("subject", e.target.value)}
              className="w-full border px-3 py-2 rounded"
              placeholder="Override template subject"
            />
          </div>

          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Body (optional)
            </label>

            <Editor
              value={values.body}
              onTextChange={(e) => handleValueChange("body", e.htmlValue)}
              style={{ height: "320px" }}
              placeholder="Override template body HTML or plain text..."
            />

            <p className="text-xs text-slate-500 mt-1">
              Merge tags like {"{{name}}"} are supported.
            </p>
          </div>

    
          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <Button
              className="bg-red-400 hover:bg-red-500 cursor-pointer text-red-900"
              icon={<Eye size={18} />}
              onClick={handlePreview}
              disabled={!selectedTemplateData}
            >
              Preview Template
            </Button>

            <Button
              onClick={handleSend}
              loading={isSending}
              icon={<Send size={18} />}
              className="bg-purple-400 hover:bg-purple-500 text-white"
 
            >
              Send Bulk Email
            </Button>
          </div>
        </div>
      </Card>

    

   {previewOpen && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="w-[55%] max-h-[80vh]  hide-scrollbar overflow-y-auto bg-white rounded-sm shadow-2xl border border-gray-200">

   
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

          {/* Email Body Preview */}
          <div className="px-6 pb-6">
            <div className="text-sm font-medium text-gray-700 mb-2">
              Email Body
            </div>

            <div className=" rounded-lg overflow-hidden shadow-sm">
              <iframe
                ref={(iframe) => {
                  if (iframe) {
                    const doc = iframe.contentDocument;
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
                      const iframeBody = doc.body;
                      const contentHeight = iframeBody.scrollHeight;

                      const maxHeight = window.innerHeight * 0.7;
                      iframe.style.height = Math.min(contentHeight, maxHeight) + "px";
                    }, 50);
                  }
                }}
                className="w-full max-h-[70vh]  h-auto hide-scrollbar bg-white"
                style={{ border: "none" }}
                title="email-preview"
              />
            </div>
          </div>
        </>
      
    </div>
  </div>
)}

    </div>
  );
};
