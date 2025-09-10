import React, { useState, useEffect, useRef } from "react"
import { DataTable, Card, InputText, Column, Button, Menu, Dropdown } from "primereact"
import Modal from "./component/modal"
import { ElearningModel, AttachmentModel } from "../../models"
import { Loading } from "../../components/customComponent"
import Swal from "sweetalert2"
import { useHistory } from "react-router-dom"
import { translateElearn } from "./component/translater"

const language = localStorage.getItem("language") || "th"
const translate = translateElearn.view[language]
const e_learning_model = new ElearningModel()
const attachment_model = new AttachmentModel()
const View = (props) => {
  const [state, setState] = useState({
    globalFilter: "",
    show_modal: false,
    e_learning_table_uuid: "",
    loading: true,
    vdo: "",
    ft: 0,
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorter: {
        field: "e_learning_name",
        order: "ASC",
      },
    },
    dropdown: [{ id: 5 }, { id: 10 }, { id: 15 }],
    dropdownParam: 10,
  })
  useEffect(() => {
    _fetchData()
  }, [state.ft, state.params])

  const _fetchData = async (params = state.params) => {
    let e_learning = await e_learning_model.getElearningBy({ params })
    setState({
      ...state,
      e_learning: e_learning.data,
      loading: false,
      total: e_learning.total,
    })
  }
  const router = useHistory()
  const menuRight = useRef(null)
  const { permission_view, permission_manage } = props.PERMISSION
  let menu = []
  if (permission_view == "1") {
    menu.push({
      label: translate.menuWatch,
      icon: "pi pi-play",
      command: () => {
        router.push(`/e-learning/video/${state.e_learning_table_uuid}`)
      },
    })
  }
  if (permission_manage == "1") {
    menu.push({
      label: translate.menuEdit,
      icon: "pi pi-file-edit",
      command: () => {
        setState({ ...state, show_modal: true })
      },
    })
  }
  if (permission_manage == "1") {
    menu.push({
      label: translate.menuDelete,
      icon: "pi pi-times-circle",
      command: () => {
        _onDelete(state.e_learning_table_uuid)
      },
    })
  }

  const openModal = () => {
    setState({
      ...state,
      show_modal: true,
      e_learning_table_uuid: "",
    })
  }

  const header = () => (
    <div className="p-1 flex justify-between items-center px-3">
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
      <Dropdown
        value={state.selectCategory}
        onChange={(e) => {
          setState((prevState) => ({
            ...prevState,
            selectCategory: e.value
          }));
          filterData(e.value, state.selectSubCategory)
        }}
        options={state.enumCategory}
        optionLabel="name"
        className="h-8 w-52 m-1 p-inputtext-sm col-12 p-0"
        placeholder={`${translate.datatableCategory}`}
        filter
        showClear
        pt={{
          root: {
            style: {
              textAlign: "center",
            }
          }
        }}
      />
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
    </div>
  )
  const filter = () => {
    let filters = {
      title: state.globalFilter,
      e_learning_name: state.globalFilter,
      description: state.globalFilter,
    }
    const newPagination = {
      ...state.params.pagination,
      current: 1,
    }
    setState({ ...state, params: { ...state.params, filters, pagination: newPagination } })
  }

  const _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(async ({ value }) => {
      if (value) {
        let resAtt
        const res = await e_learning_model.deleteElearningById({ e_learning_table_uuid: code })
        resAtt = await attachment_model.deleteAttachmentById({ ref_id: code })
        if (res.require === true && resAtt.require === true) {
          Swal.fire({
            title: "ลบรายการแล้ว !",
            text: "",
            icon: "success",
            showConfirmButton: false,
            timer: 2000,
          }).then((v) => {
            location.reload()
          })
        } else {
          Swal.fire({
            title: "เกิดข้อผิดพลาด !",
            text: "ไม่สามารถดำเนินการได้ !",
            icon: "error",
          })
        }
      }
    })
  }

  return (
    <div>
      <Loading show={state.loading} />
      <label className="text-2xl">{translate.datatableName}</label>
      {permission_manage === 1 ? (
        <div className="flex items-center justify-end gap-2 translate-y-8">
          <Button className="h-6 text-xs" label={translate.addLearning} severity="success" onClick={() => openModal()} />
        </div>
      ) : null}
      <Card>
        <DataTable
          value={state.e_learning}
          rows={100}
          footer={footer}
          header={header}
          responsiveLayout="stack"
          size="small"
          pt={{ header: { className: "p-0 bg-white" } }}
        >
          <Column
            header={translate.datatableNo}
            headerStyle={{ background: "#E2E8F0", color: "black", width: "4rem" }}
            body={(row, idx) => idx.rowIndex + 1}
          />
          <Column header={translate.datatableTitle} field="title" headerStyle={{ background: "#E2E8F0", color: "black" }} />
          <Column header={translate.datatableName} field="e_learning_name" headerStyle={{ background: "#E2E8F0", color: "black" }} />
          <Column header={translate.datatableDescription} field="description" headerStyle={{ background: "#E2E8F0", color: "black" }} />
          <Column
            field="create_date"
            header={translate.datatableCreate}
            headerStyle={{ background: "#E2E8F0", color: "black", width: "10rem" }}
            body={(rowData) =>
              new Date(rowData.create_date).toLocaleString("th-TH", {
                timeZone: "Asia/Bangkok",
                dateStyle: "short",
                timeStyle: "short",
              })
            }
          />
          <Column
            header={translate.datatableManage}
            headerStyle={{ background: "#E2E8F0", color: "black", width: "8rem" }}
            body={(rowData) => (
              <div>
                <Button
                  className="w-6 h-4 rotate-90"
                  severity="secondary"
                  icon="pi pi-ellipsis-v"
                  text
                  onClick={(event) => {
                    menuRight.current.toggle(event), setState({ ...state, e_learning_table_uuid: rowData.e_learning_table_uuid })
                  }}
                  aria-controls="popup_menu"
                  aria-haspopup
                />
                <Menu model={menu} popup ref={menuRight} id="popup_menu_right" popupAlignment="right" />
              </div>
            )}
          />
        </DataTable>
      </Card>
      {state.show_modal === true ? (
        <Modal
          show={state.show_modal}
          id={state.e_learning_table_uuid}
          onClose={() =>
            setState((prevState) => ({
              ...prevState,
              show_modal: false,
              ft: 1,
            }))
          }
        />
      ) : null}
    </div>
  )
}

export default View
