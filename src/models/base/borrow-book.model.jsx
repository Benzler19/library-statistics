import { BaseFetch } from "../main-model"
export default class BorrowBookModel extends BaseFetch {
    getBorrowBookBy = (data) =>
    this.authFetch({
      url: "borrow-book/getBorrowBookBy",
      method: "POST",
      body: JSON.stringify(data),
    })
    insertBorrowBook = (data) =>
    this.authFetch({
      url: "borrow-book/insertBorrowBook",
      method: "POST",
      body: JSON.stringify(data),
    })
    deleteBorrowBookById = (data) =>
    this.authFetch({
      url: "borrow-book/deleteBorrowBookById",
      method: "POST",
      body: JSON.stringify(data),
    })
    getBorrowBookById = (data) =>
      this.authFetch({
        url: "borrow-book/getBorrowBookById",
        method: "POST",
        body: JSON.stringify(data),
      })
    updateBorrowBookById = (data) =>
    this.authFetch({
      url: "borrow-book/updateBorrowBookById",
      method: "POST",
      body: JSON.stringify(data),
    })
}
