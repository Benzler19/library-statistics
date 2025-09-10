import { BaseFetch } from "../main-model"
export default class LogLoginModel extends BaseFetch {
    getLogLoginBy = (data) =>
    this.authFetch({
      url: "log-login/getLogLoginBy",
      method: "POST",
      body: JSON.stringify(data),
    })
}
