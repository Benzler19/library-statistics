import React, { useState, useEffect, useRef } from "react"
import { DataTable, Card, InputText, Column, Button, Menu, Dropdown } from "primereact"
import { Calendar } from "primereact/calendar";
import Modal from "./component/modal"
import { BookModel } from "../../models"
import { Loading, Enum } from "../../components/customComponent"
import Swal from "sweetalert2"
import { translateBook } from "./component/translater"
import { useHistory } from "react-router-dom/"
import ExcelCategory from "./component/excel-category";
import ExcelImportBook from "./component/excel-import-book";

const language = localStorage.getItem("language") || "th"
const translate = translateBook.view[language]

const book_model = new BookModel()
const View = (props) => {
  const [state, setState] = useState({
    globalFilter: "",
    dropdown: [{ id: 5 }, { id: 10 }, { id: 15 }],
    dropdownParam: 10,
    show_modal: false,
    book_table_uuid: "",
    loading: true,
    enumCategory: Enum.category,
    enumSubCategory: Enum.sub_category,
    selectCategory: "",
    selectSubCategory: "",
    bookOld: "",
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorter: {
        field: "book_id",
        order: "ASC",
      },
    },
  })
  const history = useHistory()
  const _fetchData = async (params = state.params) => {
    let book = await book_model.getBookBy({ params })
    setState({
      ...state,
      book: book.data,
      bookOld: book.data,
      loading: false,
      enumCategory: Enum.category,
      enumSubCategory: Enum.sub_category,
      total: book.total,
    })
  }
  const menuRight = useRef(null)
  useEffect(() => {
    _fetchData()
  }, [state.params])

  const { permission_view, permission_manage } = props.PERMISSION
  let menu = []
  if (permission_view == "1") {
    menu.push({
      label: "รายละเอียด",
      icon: "pi pi-info-circle",
      command: () => {
        history.push(`/book/detail/${state.book_table_uuid}`)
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
        _onDelete(state.book_table_uuid)
      },
    })
  }

  const openModal = () => {
    setState({
      ...state,
      show_modal: true,
      book_table_uuid: "",
    })
  }
  const filterData = (category, subCategory) => {
    if (category && subCategory) {
      const dataFilter = state.bookOld.filter((row) => {
        return row.category == category.id && row.sub_category == subCategory.id
      })
      setState((prevState) => ({
        ...prevState,
        book: dataFilter,
      }))
    } else if (category) {
      const dataFilter = state.bookOld.filter((row) => {
        return row.category == category.id
      })
      setState((prevState) => ({
        ...prevState,
        book: dataFilter,
      }))
    } else if (subCategory) {
      const dataFilter = state.bookOld.filter((row) => {
        return (row.sub_category = subCategory.id)
      })
      setState((prevState) => ({
        ...prevState,
        book: dataFilter,
      }))
    } else {
      setState((prevState) => ({
        ...prevState,
        book: state.bookOld,
      }))
    }
  }

  const header = () => (
    <div className="p-1 flex  flex-col md:flex-row justify-center md:justify-between items-center px-3 gap-2">
      <div>
        <InputText
          value={state.globalFilter}
          className="h-8 w-52"
          placeholder="search..."
          onInput={(e) => setState({ ...state, globalFilter: e.target.value })}
          onKeyPress={(e) => {
            e.code == "Enter" ? filter() : ""
          }}
        />
        <i className="absolute pi pi-search -translate-x-8 translate-y-2 text-slate-500 opacity-50"></i>
      </div>
      <div className="flex flex-col md:flex-row items-center gap-2">
        <Dropdown
          value={state.selectCategory}
          onChange={(e) => {
            setState((prevState) => ({
              ...prevState,
              selectCategory: e.value,
            }))
            filterData(e.value, state.selectSubCategory)
          }}
          options={state.enumCategory}
          optionLabel="name"
          className="h-8 w-52 col-12 "
          placeholder={`${translate.datatableCategory}`}
          filter
          showClear
          pt={{ input: { className: "p-1 " } }}
        />
        <Dropdown
          value={state.selectSubCategory}
          onChange={(e) => {
            setState((prevState) => ({
              ...prevState,
              selectSubCategory: e.value,
            }))
            filterData(state.selectCategory, e.value)
          }}
          options={state.enumSubCategory}
          optionLabel="name"
          className="h-8 w-52  "
          placeholder={`${translate.datatableSubCategory}`}
          pt={{ input: { className: "p-1 " } }}
          filter
          showClear
        />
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
      book_name: state.globalFilter,
      book_id: state.globalFilter,
      book_price: state.globalFilter,
      category: state.globalFilter,
      sub_category: state.globalFilter,
      book_date: state.globalFilter,
      book_author: state.globalFilter,
      pseudonym: state.globalFilter,
      keyword: state.globalFilter,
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
        const res = await book_model.deleteBookById({ book_table_uuid: code })
        if (res.require) {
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

  const stCategory = (rowData) => {
    let nameCategory = ""
    state.enumCategory.forEach((e) => {
      if (rowData.category == e.id) {
        nameCategory = e.name
      }
    })
    return nameCategory
  }

  const stSubCategory = (rowData) => {
    let enumSubCategory = ""
    state.enumSubCategory.forEach((e) => {
      if (rowData.sub_category == e.id) {
        enumSubCategory = e.name
      }
    })
    return enumSubCategory
  }

    return (
        <div>
            <Loading show={state.loading} />
            <label className="text-2xl">{translate.datatableList}</label>
            <div className="flex py-2 gap-4 flex-col md:flex-row divide-y md:divide-y-0 md:divide-x shadow-lg  bg-slate-50 mt-4">
        <div className="w-full text-slate-600   px-10 py-1">
          <div className="flex justify-between ">
            <div className="flex flex-col gap-1">
              <label>สรุปจำนวนหนังสือนำเข้าแยกตามหมวดหมู่</label>
              <ExcelCategory category={state.enumCategory}/>
            </div>
           
          </div>
        </div>
        <div className="w-full text-slate-600   px-10 py-1">
          <div className="flex justify-between ">
            <div className="flex flex-col gap-1">
              <label>รายชื่อหนังสือนำเข้า ตั้งแต่</label>
            
              <ExcelImportBook category={state.enumCategory}/>
            </div>
          
          </div>
        </div>
        <div className="w-full text-slate-600   px-10 py-1">
          <div className="flex justify-between ">
            <div className="flex flex-col gap-1">
              <label>รายงาน 3</label>
            
            </div>
         
          </div>
        </div>

        <div className="w-full text-slate-600   px-10 py-1">
          <div className="flex justify-between ">
            <div className="flex flex-col gap-1">
              <label>รายงาน 4</label>
           
            </div>
          
          </div>
        </div>
      </div>
            {permission_manage === 1 ? (
                <div className="flex items-center justify-end gap-2 translate-y-8">
                    <Button
                        className="h-6 text-xs"
                        label={translate.addBook}
                        severity="success"
                        onClick={() => openModal()}
                    />
                </div>
            ) : null}
            <Card>
                <DataTable
                    value={state.book}
                    rows={100}
                    header={header}
                    responsiveLayout="stack"
                    pt={{ header: { className: "p-0 bg-white" } }}
                    footer={footer}
                    size = 'small'
                >
                    <Column
                        header={translate.datatableNo}
                        headerStyle={{ background: "#E2E8F0", color: "black" }}
                        body={(row, idx) => idx.rowIndex + 1}
                    />
                    <Column
                        header={translate.datatableBookId}
                        field="book_id"
                        headerStyle={{ background: "#E2E8F0", color: "black" }}
                    />
                    <Column
                        header={translate.datatableBookName}
                        field="book_name"
                        headerStyle={{ background: "#E2E8F0", color: "black" }}
                    />
                    <Column
                        header={translate.datatableCategory}
                        field={stCategory}
                        headerStyle={{ background: "#E2E8F0", color: "black" }}
                    />
                    <Column
                        header={translate.datatableSubCategory}
                        field={stSubCategory}
                        headerStyle={{ background: "#E2E8F0", color: "black" }}
                    />
                     <Column
                        header={translate.datatableAuthor}
                        field="book_author"
                        headerStyle={{ background: "#E2E8F0", color: "black" }}
                    />
                     <Column
                        header={translate.datatablePseudonym}
                        field="pseudonym"
                        headerStyle={{ background: "#E2E8F0", color: "black" }}
                    />
                    <Column
                        header={translate.datatableKeyword}
                        field="keyword"
                        headerStyle={{ background: "#E2E8F0", color: "black" }}
                        body={(rowData) => {
                            let convert = JSON.parse(rowData.keyword)
                            return convert?.join(", ");
                        }}
                    />
                    <Column
                        header={translate.datatableManage}
                        headerStyle={{ background: "#E2E8F0", color: "black" ,overflow: 'hidden',textOverflow: 'ellipsis',whiteSpace: 'nowrap'}}
                        body={(rowData) => (
                            <div>
                                <Button
                                    className="w-6 h-4 rotate-90"
                                    severity="secondary"
                                    icon="pi pi-ellipsis-v"
                                    text
                                    onClick={(event) => {
                                        menuRight.current.toggle(event),
                                            setState({
                                                ...state,
                                                book_table_uuid: rowData.book_table_uuid,
                                            });
                                    }}
                                    aria-controls="popup_menu"
                                    aria-haspopup
                                />
                                <Menu
                                    model={menu}
                                    popup
                                    ref={menuRight}
                                    id="popup_menu_right"
                                    popupAlignment="right"
                                />
                            </div>
                        )}
                    />
                </DataTable>
            </Card>
            <Modal
                show={state.show_modal}
                id={state.book_table_uuid}
                onClose={() =>
                    setState((prevState) => ({
                        ...prevState,
                        book_table_uuid: "",
                        show_modal: false,
                    }))
                }
            />
        </div>
    );
};

export default View;
