import { BaseFetch } from "../main-model";
export default class BookModel extends BaseFetch {
  getReportClassBy = (data) =>
    this.authFetch({
      url: "book/getReportClassBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getReportStudentBy = (data) =>
    this.authFetch({
      url: "book/getReportStudentBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getReportMemberBy = (data) =>
    this.authFetch({
      url: "book/getReportMemberBy",
      method: "POST",
      body: JSON.stringify(data),
    });
}
