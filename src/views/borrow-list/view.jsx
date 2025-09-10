import React, { useState, useRef } from "react"
import { Dropdown, Button, DataTable, Column, InputText } from "primereact"
import { BorrowModel } from "../../models"
import { useHistory } from "react-router-dom"
import { useEffect } from "react"
import { status_borrow } from "../../components/customComponent/Enum"
import * as XLSX from "xlsx"
import * as translater from "./components/translater"
import { Modal } from "./components"
const borrow_model = new BorrowModel()
const View = () => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.layout[0].view[language]
  const [state, setState] = useState({
    loading: false,
    dropdown: [{ id: 5 }, { id: 10 }, { id: 15 }],
    dropdownParam: 10,
    globalFilter: "",
    borrow: [],
    borrow_id: "",
    idSet: "",
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorter: {
        field: "borrow_table_uuid",
        order: "ASC",
      },
    },
    modal :false
  })
  useEffect(() => {
    const fetchData = async (params = state.params) => {
      const borrow = await borrow_model.getBorrowLateBy({ params })
      setState({ ...state, borrow: borrow.data, total: borrow.total, loading: false })
    }
    fetchData()
  }, [state.params])

  const convert_format = (date) => {
    if (date) {
      const formattedDate = new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      return formattedDate
    } else {
      return "-"
    }
  }

  const header = () => (
    <div className="p-1 flex justify-between items-center px-3 ">
      <label className="text-md font-light">{translate.title}</label>
      <div>
        <InputText
          value={state.globalFilter}
          className="h-8 w-52"
          placeholder="search..."
          onInput={(e) => setState({ ...state, globalFilter: e.target.value })}
        />
        <i className="absolute pi pi-search -translate-x-8 translate-y-2 text-slate-500 opacity-50"></i>
      </div>
    </div>
  )

  const count_date = (set_date, revert_date) => {
    let setDate = new Date(set_date)
    let revertDate = new Date(revert_date)
    let dateDiff = revertDate - setDate
    let differenceInDays = dateDiff / (1000 * 60 * 60 * 24)
    return differenceInDays
  }

  const exportExcel = async () => {
    const data = [["ลำดับที่", "รหัสผู้ยืม", "ชื่อผู้ยืม", "วันที่ยืม", "กำหนดคืน", "จำนวนยืม", "สถานะ", "ค่าปรับ"]]

    state.borrow.forEach((item, idx) => {
      const rowBorrow = [
        idx + 1,
        item.member_id,
        item.member_name,
        convert_format(item.borrow_date),
        convert_format(item.set_date),
        convert_format(item.revert_date),
        item.book_id,
        item.count_borrow,
        item.count_revert,
        status_borrow.find((row) => row.id == item.status_borrow)?.name || "",
        count_date(item.set_date, item.revert_date) * 20,
      ]

      data.push(rowBorrow)
    })
    const ws = XLSX.utils.aoa_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1")
    XLSX.writeFile(wb, "สรุปข้อมูลหนังสือ.xlsx")
  }

  const calLateDate = (set_date) => {
    let setDate = new Date(set_date)
    let currentDate = new Date()
    let differenceInMillis = currentDate - setDate
    let differenceInDays = differenceInMillis / (1000 * 60 * 60 * 24)
    return differenceInDays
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
        <img src="/image/list-b.png" className="w-14" alt="" />
        <label className="text-2xl pl-6">{translate.title}</label>
      </div>
      <div className="flex justify-between pt-4">
        <div className="flex items-center *:px-2">
          <label>{translate.show}</label>
          <Dropdown
            className="h-8 w-18 "
            value={state.dropdownParam}
            options={state.dropdown}
            onChange={(e) => {
              const newPagination = {
                ...state.params.pagination,
                pageSize: e.value,
              }
              setState({ ...state, dropdownParam: e.value, params: { ...state.params, pagination: newPagination } })
            }}
            optionLabel="id"
            optionValue="id"
            pt={{ input: { className: "p-1 " } }}
          />
          <label>{translate.item}</label>
        </div>
        <div className="flex items-center gap-2">
          <Button className="h-6 text-xs" label="Export" icon="pi pi-file-export" severity="primary" onClick={() => exportExcel()} />
          <Button className="h-6 text-xs" label="ค่าปรับ" icon="pi pi-file-export" severity="warning" onClick={() => setState({...state,modal:true})} />
        </div>
      </div>
      <div className="pt-4">
        <DataTable
          className="border-[1px] border-t-0 "
          size="small"
          header={header}
          value={state.borrow}
          responsiveLayout="stack"
          globalFilter={state.globalFilter}
          pt={{ header: { className: "p-0 bg-white" } }}
          footer={footer}
        >
          <Column header={translate.table.code} headerStyle={{ background: "#E2E8F0", color: "black" }} field="member_id" />
          <Column header={translate.table.name} headerStyle={{ background: "#E2E8F0", color: "black" }} field="member_name" />
          <Column
            header={translate.table.borrowDate}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            field="borrow_date"
            body={(row) => convert_format(row.borrow_date)}
          />
          <Column
            header={translate.table.setDate}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            field="set_date"
            body={(row) => convert_format(row.set_date)}
          />
          <Column
            header={translate.table.late}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            body={(row) => Math.round(calLateDate(row.set_date))}
          />
          <Column header={translate.table.quantity} headerStyle={{ background: "#E2E8F0", color: "black" }} field="quantity" />

          <Column
            header={translate.table.status}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            field="status_borrow"
            body={(row) =>
              row.status_borrow == 1 && row.checkPlay != 1 ? (
                <label className="rounded-full px-2 bg-orange-400 text-white">ยังไม่คืน</label>
              ) : (
                <label className="rounded-full px-2 bg-green-400 text-white">ชำระค่าแล้ว</label>
              )
            }
          />
          <Column
            header={translate.table.LateFee}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            body={(row) =>
              row.status_borrow == "1" ? (
                <div className="flex gap-2">
                  <a href={`/borrow-list/${row.borrow_table_uuid}`} className="hover:font-bold text-red-600 underline">
                    {translate.table.LateFee}
                  </a>
                </div>
              ) : (
                ""
              )
            }
          />
        </DataTable>
      </div>
      {state.modal == true ?<Modal isShow = {state.modal} onClose={()=>{setState({...state,modal:false})}}></Modal>:null}
    </div>
  )
}

export default View
