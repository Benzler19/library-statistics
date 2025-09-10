import { BaseFetch } from "../main-model"
export default class FeeModel extends BaseFetch {
  getFeeBy = (data) =>
    this.authFetch({
      url: "fee/getFeeBy",
      method: "POST",
      body: JSON.stringify(data),
    })
  insertFee = (data) =>
    this.authFetch({
      url: "fee/insertFee",
      method: "POST",
      body: JSON.stringify(data),
    })
}
