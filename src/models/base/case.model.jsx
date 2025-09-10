import { BaseFetch } from "../main-model"
export default class CaseModel extends BaseFetch {
  getCaseBy = (data) =>
    this.authFetch({
      url: "Case/getCaseBy",
      method: "POST",
      body: JSON.stringify(data),
    })
  getCaseById = (data) =>
    this.authFetch({
      url: "Case/getCaseById",
      method: "POST",
      body: JSON.stringify(data),
    })
  updateCaseById = (data) =>
    this.authFetch({
      url: "Case/updateCaseById",
      method: "POST",
      body: JSON.stringify(data),
    })
  insertCase = (data) =>
    this.authFetch({
      url: "Case/insertCase",
      method: "POST",
      body: JSON.stringify(data),
    })
  deleteCaseById = (data) =>
    this.authFetch({
      url: "Case/deleteCaseById",
      method: "POST",
      body: JSON.stringify(data),
    })
}
