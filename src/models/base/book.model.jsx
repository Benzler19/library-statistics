import { BaseFetch } from "../main-model";
export default class BookModel extends BaseFetch {
  getBookBy = (data) =>
    this.authFetch({
      url: "book/getBookBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getBookNewBy = (data) =>
    this.authFetch({
      url: "book/getBookNewBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getBookById = (data) =>
    this.authFetch({
      url: "book/getBookById",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHeaderBook = (data) =>
    this.authFetch({
      url: "book/getHeaderBook",
      method: "POST",
      body: JSON.stringify(data),
    });
  getHistoryBookBy = (data) =>
    this.authFetch({
      url: "book/getHistoryBookBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getSearchBookBy = (data) =>
    this.authFetch({
      url: "book/getSearchBookBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  updateBookById = (data) =>
    this.authFetch({
      url: "book/updateBookById",
      method: "POST",
      body: JSON.stringify(data),
    });
  insertBook = (data) =>
    this.authFetch({
      url: "book/insertBook",
      method: "POST",
      body: JSON.stringify(data),
    });
  deleteBookById = (data) =>
    this.authFetch({
      url: "book/deleteBookById",
      method: "POST",
      body: JSON.stringify(data),
    });
  getBookCategoryBy = (data) =>
    this.authFetch({
      url: "book/getBookCategoryBy",
      method: "POST",
      body: JSON.stringify(data),
    });
  getBookImportBy = (data) =>
    this.authFetch({
      url: "book/getBookImportBy",
      method: "POST",
      body: JSON.stringify(data),
    });
    getBookLanguageImportBy = (data) =>
    this.authFetch({
      url: "book/getBookLanguageImportBy",
      method: "POST",
      body: JSON.stringify(data),
    });
    getBookTypeImportBy = (data) =>
      this.authFetch({
        url: "book/getBookTypeImportBy",
        method: "POST",
        body: JSON.stringify(data),
      });
}
