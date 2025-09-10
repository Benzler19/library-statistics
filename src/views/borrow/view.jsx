import React, { useState, useRef } from "react"
import { Dropdown, Button, DataTable, Column, InputText, Menu, Card } from "primereact"
import { BorrowModel, BorrowBookModel, BookModel } from "../../models"
import { useHistory } from "react-router-dom"
import { useEffect } from "react"
import { Enum } from "../../components/customComponent"
import Modal from "./components/modal"
import PermissionModal from "./components/modal-permission"
import ModalRevert from "./components/modal-revert"
import Swal from "sweetalert2"
import * as translater from "./components/translater"
import { useLocation } from "react-router-dom"
const borrow_model = new BorrowModel()
const borrow_book_model = new BorrowBookModel()
const book_model = new BookModel()

const View = (props) => {
  const location = useLocation()
  const id_back = location.state?.id
  const language = localStorage.getItem("language") || "th"
  const translate = translater.layout[0].view[language]
  const [state, setState] = useState({
    loading: false,
    borrow_table_uuid: id_back ? id_back : "",
    dropdown: [{ id: 5 }, { id: 10 }, { id: 15 }],
    dropdownParam: 10,
    globalFilter: "",
    borrow: [],
    borrow_id: "",
    idSet: "",
    showModal: false,
    showModalRevert: id_back ? true : false,
    type: id_back ? 1 : 0,
    status_borrow: "",
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorter: {
        field: "borrow_table_uuid",
        order: "ASC",
      },
    },
    permissionModal: false,
  })

  const router = useHistory()
  const menuRight = useRef(null)

  useEffect(() => {
    const fetchData = async (params = state.params) => {
      const borrow = await borrow_model.getBorrowBy({ params })
      const book = await book_model.getHeaderBook()

      let { not_revert, top_category, top_category_count, total_book_count, total_borrow } = book.data[0] || {}
      setState({
        ...state,
        borrow: borrow.data,
        total: borrow.total,
        loading: false,
        not_revert,
        top_category,
        top_category_count,
        total_book_count,
        total_borrow,
      })
    }

    fetchData()
  }, [state.params])

  const convert_format = (date) => {
    const formattedDate = new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
    return formattedDate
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

  const menu = [
    {
      label: translate.management.detail,
      icon: "pi pi-info-circle",
      command: () => {
        router.push(`/borrow/detail/${state.borrow_table_uuid}`)
      },
    },
    {
      label: "Edit",
      icon: "pi pi-file-edit",
      command: () => {
        setState({ ...state, showModal: true, type: 1 })
      },
    },
    {
      label: translate.management.delete,
      icon: "pi pi-times-circle",
      command: () => {
        _onDelete(state.borrow_table_uuid)
      },
    },
    {
      label: translate.management.revert,
      icon: "pi pi-undo",
      command: () => {
        setState({ ...state, showModalRevert: true, type: 2 })
      },
    },
  ]

  const _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(async ({ value }) => {
      if (value) {
        const res = await borrow_book_model.deleteBorrowBookById({ borrow_table_uuid: code })
        if (res.require) {
          Swal.fire({
            title: "ลบรายการแล้ว !",
            text: "",
            icon: "success",
            showConfirmButton: false,
            timer: 2000,
          }).then((v) => {
            // setState({ ...state, role_id: "" })
            fetchData()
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

  const openModal = () => {
    setState({
      ...state,
      showModal: true,
      type: 0,
    })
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

  const formatEnum = (data) => {
    const formatDate = (Enum.category.find((item) => (item.id = data)) || {}).name
    return formatDate
  }
  return (
    <div>
      <div className="flex items-center">
        <img src="/image/list-b.png" className="w-14" alt="" />
        <label className="text-2xl pl-6">{translate.title}</label>
      </div>
      <div className="flex py-2 gap-4 flex-col md:flex-row divide-y md:divide-y-0 md:divide-x shadow-lg  bg-slate-50 mt-4">
        <div className="w-full text-slate-600   px-10 py-1">
          <div className="flex justify-between ">
            <div className="flex flex-col gap-1">
              <label>{translate.topBorrow}</label>
              <label>{state.top_category_count}</label>
              <label className="truncate">{formatEnum(state.top_category)}</label>
            </div>
            <div className="">
              <div className="flex items-center justify-center w-10 h-10 bg-green-400 rounded-lg shadow-md">
                <i className="pi pi-trophy text-white"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full text-slate-600   px-10 py-1">
          <div className="flex justify-between ">
            <div className="flex flex-col gap-1">
              <label>{translate.borrowList}</label>
              <label>{state.total_borrow}</label>
              <label>{translate.totalBorrowList}</label>
            </div>
            <div className="">
              <div className="flex items-center justify-center w-10 h-10 bg-orange-400 rounded-lg shadow-md">
                <i className="pi pi-bookmark text-white"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full text-slate-600   px-10 py-1">
          <div className="flex justify-between ">
            <div className="flex flex-col gap-1">
              <label>{translate.bookList}</label>
              <label>{state.total_book_count}</label>
              <label>{translate.totalBorrowList}</label>
            </div>
            <div className="">
              <div className="flex items-center justify-center w-10 h-10 bg-yellow-400 rounded-lg shadow-md">
                <i className="pi pi-book text-white"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full text-slate-600   px-10 py-1">
          <div className="flex justify-between ">
            <div className="flex flex-col gap-1">
              <label>{translate.revertBookList}</label>
              <label>{state.not_revert}</label>
              <label>{translate.totalRevertBook}</label>
            </div>
            <div className="">
              <div className="flex items-center justify-center w-10 h-10 bg-blue-400 rounded-lg shadow-md">
                <i className="pi pi-receipt text-white"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-between pt-10">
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
        <div className="flex flex-col md:flex-row items-center gap-2">
          <Button
            className="h-6 text-xs"
            label={translate.addBorrow}
            icon="pi pi-plus"
            severity="success"
            onClick={() => {
              openModal()
            }}
          />
          <Button
            className="h-6 text-xs"
            label={translate.permissionBook}
            icon="pi pi-lock"
            severity="warning"
            onClick={() => {
              setState({ ...state, permissionModal: true })
            }}
          />
        </div>
      </div>
      <div className="pt-4">
        <DataTable
          className="border-[1px] border-t-0 "
          size="small"
          header={header}
          value={state.borrow}
          responsiveLayout="stack"
          pt={{ header: { className: "p-0 bg-white" } }}
          footer={footer}
        >
          <Column header={translate.table.code} headerStyle={{ background: "#E2E8F0", color: "black" }} field="member_table_uuid" />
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
            header={translate.table.status}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            field="status_borrow"
            body={(row) =>
              row.status_borrow == 1 ? (
                <label className="rounded-full px-2 bg-orange-400 text-white">ยังไม่คืน</label>
              ) : (
                <label className="rounded-full px-2 bg-green-400 text-white">คืนแล้ว</label>
              )
            }
          />
          <Column
            header={translate.table.management}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            body={(row) => (
              <div className="flex gap-2">
                <Button
                  className="w-6 h-4 rotate-90"
                  severity="secondary"
                  icon="pi pi-ellipsis-v"
                  text
                  onClick={(event) => {
                    menuRight.current.toggle(event),
                      setState({ ...state, borrow_table_uuid: row.borrow_table_uuid, status_borrow: row.status_borrow })
                  }}
                />
                <Menu model={menu} popup ref={menuRight} id="popup_menu_right" popupAlignment="right" />
              </div>
            )}
          />
        </DataTable>
      </div>

      {state.permissionModal ? (
        <PermissionModal isShow={state.permissionModal} onClose={() => setState({ ...state, permissionModal: false })} />
      ) : null}
      {state.showModal ? (
        <Modal
          id={state.borrow_table_uuid}
          isShow={state.showModal}
          type={state.type}
          status_borrow={state.status_borrow}
          onClose={() => setState({ ...state, showModal: false, role_id: "update" })}
        />
      ) : null}
      {state.showModalRevert ? (
        <ModalRevert
          id={state.borrow_table_uuid}
          isShow={state.showModalRevert}
          type={state.type}
          onClose={() => {
            setState({ ...state, showModalRevert: false, role_id: "update" })
            router.replace(router.location.pathname, { state: null })
          }}
        />
      ) : null}
    </div>
  )
}

export default View
