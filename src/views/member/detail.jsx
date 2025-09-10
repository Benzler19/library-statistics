import React, { useEffect, useState } from "react"
import { DataTable, Column, Button } from "primereact"
import { UserModel, BorrowModel } from "../../models"
import { Enum } from "../../components/customComponent"
import * as translater from "./translator"
import { generateExcel } from "./components/book-excel.export"
const borrow_model = new BorrowModel()
const user_model = new UserModel()
const Detail = ({ match }) => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.member.detail[language]
  const [state, setState] = useState({
    loading: false,
    params: {
      pagination: { current: 1, pageSize: 10 },
    },
  })
  useEffect(() => {
    const fetchData = async (params = state.params) => {
      const code = match.params.id
      const user = await user_model.getUserById({ user_id: code })
      let { firstname, member_id, prefix_id, role_name, lastname, tel, email, base64 } = user.data[0] || {}
      const history = await borrow_model.getBorrowByMemberId({ member_id, params })

      setState({ ...state, firstname, member_id, prefix_id, role_name, lastname, tel, email, base64, history: history.data, total: history.total })
    }
    fetchData()
  }, [state.params])
  const enumPrefix = (data) => {
    let prefix = (Enum.prefix.find((val) => data == val.id) || {}).name
    return prefix
  }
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
  return (
    <div>
      <div className="flex items-center">
        <img src="/image/member-b.png" className="w-14" alt="" />
        <label className="text-2xl pl-6">{translate.header}</label>
      </div>
      <div className=" pt-4 ">
        <div className="grid grid-cols-1 lg:grid-cols-3">
          <div className="flex flex-col items-center">
            <img src={`${state.base64 ?? "/image/muangyang.png"}`} className="rounded-full w-40 mt-5" alt="" />
          </div>
          <div className="max-lg:pt-4 lg:col-span-2">
            <table className="table-auto  border-collapse w-full h-full">
              <tbody className="*:border-2 ">
                <tr>
                  <td className="pl-4">{translate.firstname}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4">{` ${state.firstname}`}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.lastname}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4">{`${state.lastname}`}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.memberId}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4">{state.member_id}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.class}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{"ป.1"}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.memberType}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.role_name}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.tel}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.tel}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.email}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full">{state.email}</label>
                  </td>
                </tr>
                <tr>
                  <td className="pl-4">{translate.lastLogin}</td>
                  <td>
                    <label className="border-2 rounded-xl text-sm border-black block px-4 h-full"> </label>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex flex-col items-center pt-12 ">
          <div className=" grid grid-cols-3 w-full place-items-center">
            <div></div>
            <label className="text-xl">ประวัติการยืม</label>
            <Button
              className="flex justify-end h-6 text-xs w-[8rem] place-self-end"
              label={"export"}
              icon="pi pi-file-excel"
              severity="success"
              onClick={() => generateExcel(state.member_id)}
            />
          </div>
          <div className="overflow-hidden rounded-t-xl w-full">
            <DataTable
              className="border-[1px] border-t-0  "
              size="small"
              value={state.history}
              responsiveLayout="stack"
              pt={{ header: { className: "p-0 bg-white" } }}
              footer={footer}
            >
              <Column header={translate.bookName} headerStyle={{ background: "#E2E8F0", color: "black" }} field={"book_name"} />
              <Column header={translate.status} headerStyle={{ background: "#E2E8F0", color: "black" }} field="role_name" />
              <Column header={translate.borrowDate} headerStyle={{ background: "#E2E8F0", color: "black" }} />
            </DataTable>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Detail
