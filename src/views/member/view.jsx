import React, { useState, useRef } from "react"
import { Dropdown, Button, DataTable, Column, InputText, Menu } from "primereact"
import { UserModel } from "../../models"
import { useHistory } from "react-router-dom"
import { useEffect } from "react"
import { Enum, Loading } from "../../components/customComponent"
import { UserModal, BarcodeModal, } from "./components"
import Swal from "sweetalert2"
import * as translater from "./translator"
import ExcelCategory from "./components/excel-category";


const user_model = new UserModel()
const View = () => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.member.view[language]
  const [state, setState] = useState({
    loading: true,
    dropdown: [{ id: 5 }, { id: 10 }, { id: 15 }],
    dropdownParam: 10,
    globalFilter: "",
    member: [],
    role_id: "",
    idSet: "",
    showModal: false,
    selectedUser: [],
    showPrintModal: false,
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorter: {
        field: "member_id",
        order: "ASC",
      },
    },
  })
  const menu = [
    {
      label: translate.menuDetail,
      icon: "pi pi-info-circle",
      command: () => {
        router.push(`/member/${state.idSet}`)
      },
    },
    {
      label: translate.menuEdit,
      icon: "pi pi-file-edit",
      command: () => {
        setState({ ...state, showModal: true })
      },
    },
    {
      label: translate.menuDelete,
      icon: "pi pi-times-circle",
      command: () => {
        _onDelete(state.idSet)
      },
    },
  ]
  const router = useHistory()
  const menuRight = useRef(null)
  useEffect(() => {
    const fetchData = async (params = state.params) => {
      const user = await user_model.getUserBy({ params })

      setState({ ...state, user: user.data, total: user.total, loading: false })
    }
    fetchData()
  }, [state.role_id, state.params])
  const _onDelete = (code) => {
    Swal.fire({
      title: translate.swalTitle,
      text: translate.swalText,
      icon: "warning",
      showCancelButton: true,
    }).then(async ({ value }) => {
      if (value) {
        const res = await member_model.deleteMemberById({ member_id: code })
        if (res.require) {
          Swal.fire({
            title: translate.swalSubText,
            text: "",
            icon: "success",
            showConfirmButton: false,
            timer: 2000,
          }).then((v) => {
            setState({ ...state, role_id: "หีหมา" })
          })
        } else {
          Swal.fire({
            title: translate.errorTitle,
            text: translate.errorText,
            icon: "error",
          })
        }
      }
    })
  }
  const filter = () => {
    let filters = {
      firstname: state.globalFilter,
      lastname: state.globalFilter,
    }
    const newPagination = {
      ...state.params.pagination,
      current: 1,
    }
    setState({ ...state, params: { ...state.params, filters, pagination: newPagination } })
  }
  const enumPrefix = (data) => {
    let prefix = (Enum.prefix.find((val) => data == val.id) || {}).name
    return prefix
  }
  const header = () => (
    <div className="p-1 flex justify-between items-center px-3 ">
      <label className="text-md font-light">{translate.dataTableLabel}</label>
      <div>
        <InputText
          value={state.globalFilter}
          className="h-8 w-52"
          placeholder={translate.search}
          onInput={(e) => setState({ ...state, globalFilter: e.target.value })}
          onKeyPress={(e) => {
            e.code == "Enter" ? filter() : ""
          }}
        />
        <i className="absolute pi pi-search -translate-x-8 translate-y-2 text-slate-500 opacity-50"></i>
      </div>
    </div>
  )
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
      <Loading show={state.loading} />
      <div className="flex items-center">
        <img src="/image/member-b.png" className="w-14" alt="" />
        <label className="text-2xl pl-6"> {translate.header}</label>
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
          <label>{translate.list}</label>
        </div>
        <div className="flex-col md:flex-row  items-center ">
        < ExcelCategory/>
        <Button
            className="h-6 text-xs w-[8rem] mb-2 sm:mb-0 sm:mr-2"
            label={translate.addclass}
            icon="pi pi-file-excel"
            severity="primary"
            onClick={() => router.push("/member/insert")}
          />
          <Button
            className="max-sm:hidden h-6 text-xs w-[8rem] mb-2 sm:mb-0 sm:mr-2"
            label={translate.print}
            icon="pi pi-print"
            severity="success"
            disabled={state.selectedUser.length < 1}
            onClick={() => setState({ ...state, showPrintModal: true })}
          />
          
          <Button
            className="h-6 text-xs w-[8rem] mb-2 sm:mb-0 sm:mr-2"
            label={translate.addclass}
            icon="pi pi-plus"
            severity="primary"
            onClick={() => router.push("/member/insert")}
          />
          <Button
            className="h-6 w-[8rem]  text-xs  "
            label={translate.addmember}
            icon="pi pi-plus"
            severity="secondary"
            onClick={() => {
              setState({ ...state, showModal: true, idSet: "" })
            }}
          />
        </div>
      </div>
      <div className="pt-4">
        <DataTable
          className="border-[1px] border-t-0 "
          size="small"
          header={header}
          value={state.user}
          responsiveLayout="stack"
          selectionMode={"checkbox"}
          selection={state.selectedUser}
          onSelectionChange={(e) => {
            setState({ ...state, selectedUser: e.value })
          }}
          dataKey="member_id"
          pt={{ header: { className: "p-0 bg-white" } }}
          footer={footer}
        >
          <Column selectionMode="multiple" headerStyle={{ background: "#E2E8F0", color: "black", width: "2rem" }}></Column>
          <Column header={translate.headerCode} headerStyle={{ background: "#E2E8F0", color: "black" }} field="member_id" />
          <Column
            header={translate.fullname}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            field={(row) => `${enumPrefix(row.prefix_id)}${row.firstname} ${row.lastname}`}
          />
          <Column header={translate.roleName} headerStyle={{ background: "#E2E8F0", color: "black" }} field="role_name" />
          <Column
            header={translate.status}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            field={(row) =>
              row.is_active == 1 ? (
                <label className="rounded-full px-2 bg-green-400 text-white">ใช้งาน</label>
              ) : (
                <label className="rounded-full px-2 bg-red-400 text-white">ไม่ใช้งาน</label>
              )
            }
          />
          <Column
            header={translate.manage}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            body={(row) => (
              <div className="flex gap-2">
                <Button
                  className="w-6 h-4 rotate-90"
                  severity="secondary"
                  icon="pi pi-ellipsis-v"
                  text
                  onClick={(event) => {
                    menuRight.current.toggle(event), setState({ ...state, idSet: row.user_id })
                  }}
                />
                <Menu model={menu} popup ref={menuRight} id="popup_menu_right" popupAlignment="right" />
              </div>
            )}
          />
          
        </DataTable>
      </div>
      {state.showModal ? (
        <UserModal id={state.idSet} isShow={state.showModal} onClose={() => setState({ ...state, showModal: false, role_id: "update" })} />
      ) : null}
      {state.showPrintModal ? (
        <BarcodeModal
          list={state.selectedUser}
          isShow={state.showPrintModal}
          onClose={() => setState({ ...state, showPrintModal: false, role_id: "update" })}
        />
      ) : null}
    </div>
  )
}

export default View
