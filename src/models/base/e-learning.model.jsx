import { BaseFetch } from "../main-model"
export default class ElearningModel extends BaseFetch {
    getElearningBy = (data) =>
    this.authFetch({
      url: "e-learning/getElearningBy",
      method: "POST",
      body: JSON.stringify(data),
    })
    getElearningById = (data) =>
    this.authFetch({
      url: "e-learning/getElearningById",
      method: "POST",
      body: JSON.stringify(data),
    })
    updateElearningById = (data) =>
    this.authFetch({
      url: "e-learning/updateElearningById",
      method: "POST",
      body: JSON.stringify(data),
    })
    insertElearning = (data) =>
    this.authFetch({
      url: "e-learning/insertElearning",
      method: "POST",
      body: JSON.stringify(data),
    })
    deleteElearningById = (data) =>
    this.authFetch({
      url: "e-learning/deleteElearningById",
      method: "POST",
      body: JSON.stringify(data),
    })
}
