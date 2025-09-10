import React, { useEffect, useState } from "react"
import { DataTable, Column, Button } from "primereact"
import { BookModel } from "../../models"
import { translateBook } from "./component/translater"
import { useHistory } from "react-router-dom"
const book_model = new BookModel()
const Detail = ({ match }) => {
  const language = localStorage.getItem("language") || "th"
  const translate = translateBook.detail[language]
  const [state, setState] = useState({
    params: {
      pagination: { current: 1, pageSize: 10 },
    },
  })
  const history = useHistory()
  useEffect(() => {
    const fetchData = async (params = state.params) => {
      const { code } = match.params
      let book = await book_model.getBookById({ book_table_uuid: code })
      let book_history = await book_model.getHistoryBookBy({ book_table_uuid: code, params })
      let {
        book_id,
        book_name,
        book_author,
        book_page,
        book_ref,
        book_title,
        book_create,
        book_price,
        book_start,
        book_isbn,
        category,
        sub_category,
        base64,
        book_date,
      } = book.data[0] || {}
      setState({
        ...state,
        book_name,
        book_author,
        book_page,
        book_ref,
        book_title,
        book_create,
        book_price,
        book_start,
        book_isbn,
        category,
        sub_category,
        base64,
        book_date,
        book_id,
        history: book_history.data,
        total: book_history.total,
      })
    }
    fetchData()
  })

  const footer = () => (
    <div className="p-1 flex justify-end items-center px-3 ">
      <div className="*:mr-4">
        <label className="text-sm">{`${state.params.pagination.current} of  ${Math.ceil(state.total / state.params.pagination.pageSize)} `}</label>
        <Button
          text
          icon="pi pi-angle-left"
          className="w-4 h-4"
          disabled={state.params.pagination.current <= 1}
          onClick={() => {
            const newPagination = {
              ...state.params.pagination,
              current: state.params.pagination.current - 1,
            }
            setState({ ...state, params: { ...state.params, pagination: newPagination } })
          }}
        />
        <Button
          text
          icon="pi pi-angle-right"
          className="w-4 h-4"
          disabled={Math.ceil(state.total / state.params.pagination.pageSize) <= state.params.pagination.current}
          onClick={() => {
            const newPagination = {
              ...state.params.pagination,
              current: state.params.pagination.current + 1,
            }
            setState({ ...state, params: { ...state.params, pagination: newPagination } })
          }}
        />
      </div>
    </div>
  )

  const formatDate = (data) => {
    const date = new Date(data)
    const formattedDateTime = `${date.getFullYear()}/${(date.getMonth() + 1).toString().padStart(2, "0")}/${date
      .getDate()
      .toString()
      .padStart(2, "0")}`

    return formattedDateTime
  }

  const showStatus = (data) => {
    if (data == 1) return <div className="text-red-500">ยังไม่คืน</div>
    return <div className="text-green-600">คืน</div>
  }
  return (
    <div>
      <div className="flex items-center">
        <img src="/image/member-b.png" className="w-14" alt="" />
        <label className="text-2xl pl-6">{translate.header}</label>
      </div>
      <div className=" pt-4 ">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="flex flex-col items-center">
            <img src={`${state.base64 ?? "/image/muangyang.png"}`} className=" w-full mt-5 border-4 p-10" alt="" />
          </div>
          <div className="max-lg:pt-4 lg:col-span-2">
            <table className="table-auto  border-collapse w-full h-full">
              <tbody className="*:border-2 ">
                <tr>
                  <td className="pl-4">{translate.bookId}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4">{` ${state.book_id}`}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.bookTitle}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4">{`${state.book_title}`}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.bookName}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4">{state.book_name}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.isbn}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.book_isbn}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.category}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.category}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.subCategory}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.sub_category}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.price}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.book_price}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.importDate}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{formatDate(state.book_date)}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.author}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.book_author} </label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.bookCreate}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.book_create}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.bookRef}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.book_ref} </label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.bookPage}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.book_page}</label>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex flex-col items-center pt-12 ">
          <label className="text-xl">{translate.history}</label>
          <div className="overflow-hidden rounded-t-xl w-full">
            <DataTable
              className="border-[1px] border-t-0  "
              size="small"
              value={state.history}
              responsiveLayout="stack"
              pt={{ header: { className: "p-0 bg-white" } }}
              footer={footer}
            >
              <Column header={translate.name} headerStyle={{ background: "#E2E8F0", color: "black" }} body={(row) => row.firstname + "   " + row.lastname} />
              <Column
                header={translate.status}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                body={(row) => showStatus(row.status_borrow)}
              />
              <Column
                header={translate.borrowDate}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                body={(row) => formatDate(row.borrow_date)}
              />
              <Column header={translate.revertDate} headerStyle={{ background: "#E2E8F0", color: "black" }} body={(row) => formatDate(row.revert_date)} />
            </DataTable>
          </div>
        </div>
      </div>
      <div className=" flex justify-end w-full my-4"> <Button  label={translate.back} severity = 'secondary' outlined size='small' onClick={()=>history.push('/book')}></Button></div>
    </div>
  )
}

export default Detail
