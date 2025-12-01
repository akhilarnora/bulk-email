const user_service = "user-service";
export const AuthApi = {
  login: `${user_service}/api/user-login`,
  cacheDataCheck: `${user_service}/api/user/app/cache-data?appId=1`,
  duplicateCheck: "api-auth/duplicate-check/",
  authLogin: "authentications/login/",
  accessToken: "api-auth/access-token/",
  employeeEmailCheck: "employee/employee-email-check/?email=",
};


export const templateApi = {
  listTemplates: "/bulk-email-service/api/templates/find",
  viewTemplates: "/bulk-email-service/api/templates/",
  listTemplatesOptions: "/bulk-email-service/api/templates",
  createTemplates:"bulk-email-service/api/templates ",
  deleteTemplate:"bulk-email-service/api/templates/",
  updateTemplates:"bulk-email-service/api/templates/",
  uploadFile:"bulk-email-service/api/emails/send-email",
 csvDownload:"bulk-email-service/api/emails/download-csv-template",
 
};


export const emailReportsApi = {
  listEmailReports: "bulk-email-service/api/reports/email-campaigns",
  fetchEmailReports: "bulk-email-service/api/reports/email-events",
  exportEmailReports: "bulk-email-service/api/reports/download/csv-report",
};
