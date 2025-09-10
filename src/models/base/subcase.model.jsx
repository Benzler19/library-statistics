import { BaseFetch } from "../main-model";
export default class SubcaseModel extends BaseFetch {
  getSubcaseBy = (data) =>
    this.authFetch({
      url: "Subcase/getSubcaseBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getSubcaseByGroup = (data) =>
    this.authFetch({
      url: "Subcase/getSubcaseByGroup",
      method: "POST",
      body: JSON.stringify(data),
    });
  getSubcaseById = (data) =>
    this.authFetch({
      url: "Subcase/getSubcaseById",
      method: "POST",
      body: JSON.stringify(data),
    });
  updateSubcaseById = (data) =>
    this.authFetch({
      url: "Subcase/updateSubcaseById",
      method: "POST",
      body: JSON.stringify(data),
    });
  insertSubcase = (data) =>
    this.authFetch({
      url: "Subcase/insertSubcase",
      method: "POST",
      body: JSON.stringify(data),
    });
  deleteSubcaseById = (data) =>
    this.authFetch({
      url: "Subcase/deleteSubcaseById",
      method: "POST",
      body: JSON.stringify(data),
    });
}
