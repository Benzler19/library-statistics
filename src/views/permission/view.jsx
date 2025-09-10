import React, { useState } from "react"
import { Dropdown, Button, DataTable, Column, InputText } from "primereact"
import { RoleModel } from "../../models"
import { useHistory } from "react-router-dom"
import { useEffect } from "react"
import Swal from "sweetalert2"
import * as translater from "./components/translater"
const role_model = new RoleModel()
const View = () => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.layout[0].view[language]
  const [state, setState] = useState({
    loading: false,
    dropdown: [
      { id: 0, name: 5 },
      { id: 1, name: 10 },
      { id: 2, name: 15 },
    ],
    dropdownParam: 1,
    globalFilter: "",
    role: [],
    role_id: "",
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorters: {},
    },
  })
  const router = useHistory()
  useEffect(() => {
    const fetchData = async (params = state.params) => {
      const role = await role_model.getRoleBy({ params })
      setState({ ...state, role: role.data, total: role.total })
    }
    fetchData()
  }, [state.role_id])
  const _onDelete = (code) => {
    Swal.fire({
      title: `${translate.alert.title}`,
      text: `${translate.alert.text}`,
      icon: "warning",
      showCancelButton: true,
    }).then(async ({ value }) => {
      if (value) {
        const res = await role_model.deleteRoleById({ role_id: code })
        if (res.require) {
          Swal.fire({
            title: `${translate.alert.titleSuccess}`,
            text: "",
            icon: "success",
            showConfirmButton: false,
            timer: 2000,
          }).then((v) => {
            setState({ ...state, role_id: "หีหมา" })
          })
        } else {
          Swal.fire({
            title: `${translate.alert.titleError}`,
            text: `${translate.alert.textError}`,
            icon: "error",
          })
        }
      }
    })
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
  const filter = () => {
    let filters = {
      role_name: state.globalFilter,
    }
    const newPagination = {
      ...state.params.pagination,
      current: 1,
    }
    setState({ ...state, params: { ...state.params, filters, pagination: newPagination } })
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
        <img src="/image/user-normal-b.png" className="w-14" alt="" />
        <label className="text-2xl pl-6">{translate.title}</label>
      </div>
      <div className="flex justify-between pt-4">
        <div className="flex items-center *:px-2">
          <label>{translate.show}</label>
          <Dropdown
            className="h-8 w-18 "
            value={state.dropdownParam}
            options={state.dropdown}
            onChange={(e) => setState({ ...state, dropdown: e.value })}
            optionLabel="name"
            optionValue="id"
            pt={{ input: { className: "p-1 " } }}
          />
          <label>{translate.items}</label>
        </div>
        <div className="flex items-center">
          <Button
            className="h-6 text-sm"
            label={translate.addUserType}
            icon="pi pi-plus"
            severity="success"
            onClick={() => router.push("/permission/insert")}
          />
        </div>
      </div>
      <div className="pt-4">
        <DataTable
          className="border-[1px] border-t-0 "
          size="small"
          header={header}
          footer={footer}
          value={state.role}
          responsiveLayout="stack"
          globalFilter={state.globalFilter}
          pt={{ header: { className: "p-0 bg-white" } }}
        >
          <Column header={translate.no} headerStyle={{ background: "#E2E8F0", color: "black" }} body={(row, idx) => idx.rowIndex + 1} />
          <Column header={translate.usageType} headerStyle={{ background: "#E2E8F0", color: "black" }} field="role_name" />
          <Column
            header={translate.management}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            body={(row) => (
              <div className="flex gap-2">
                <Button
                  className="text-yellow-400 w-6 h-6"
                  severity="warning"
                  icon="pi pi-pencil"
                  rounded
                  text
                  onClick={() => router.push(`/permission/${row.role_id}`)}
                />
                <Button
                  className="w-6 h-6"
                  severity="danger"
                  icon="pi pi-trash"
                  rounded
                  text
                  onClick={() => {
                    _onDelete(row.role_id)
                  }}
                />
              </div>
            )}
          />
        </DataTable>
      </div>
    </div>
  )
}

export default View
