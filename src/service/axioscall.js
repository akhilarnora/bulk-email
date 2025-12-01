import axiosInstance from "./axiosInstance";
export const postApi = async (url, data) => {
  const response = await axiosInstance.post(url, data);
  return response;
};

export const putApi = async (url, data) => {
  const response = await axiosInstance.put(url, data);
  return response.data;
};

export const getApi = async (url) => {
  const response = await axiosInstance.get(url);
  return response;
};

export const deleteApi = async (url) => {
  const response = await axiosInstance.delete(url);
  return response;
};
export const patchApi = async (url, data) => {
  const response = await axiosInstance.patch(url, data);
  return response.data;
};

export const postApiBlob = async (url, data = {}) => {
  const response = await axiosInstance.post(url, data, {
    responseType: "blob",
  });
  return response;
};
export const postApiBlobMultipart = async (url, formData) => {
  return await axiosInstance.post(url, formData, {
    headers: {
      "Content-Type": undefined,
    },
  });
};



export const getApiBlob = async (url) => {
  const response = await axiosInstance.get(url, { responseType: "blob" });
  return response;
};

export const getApiDownload = async (url) => {
  const response = await axiosInstance.get(url, { responseType: "blob" });
  return {
    blob: response.data,
    headers: response.headers,
  };
};
