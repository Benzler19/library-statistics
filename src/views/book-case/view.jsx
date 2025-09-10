import React, { useState, useRef } from "react"
import { useHistory } from "react-router-dom"
import { Dropdown, Button, DataTable, Column, InputText } from "primereact"
import { BookModel } from "../../models"
import { useEffect } from "react"
import { Enum, Loading } from "../../components/customComponent"
import { BarcodeBookModal, BarcodeModal, DetailModal, ListBookModal, ExcelExportLanguage, ExcelExportType , ExcelExportCategory} from "./components"
import * as translater from "./translator"

const book_model = new BookModel()
const View = () => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.book_case.view[language]
  const [state, setState] = useState({
    loading: true,
    dropdown: [{ id: 5 }, { id: 10 }, { id: 15 }],
    dropdownParam: 10,
    globalFilter: "",
    member: [],
    role_id: "",
    idSet: "",
    showModal: false,
    selectedBook: [],
    showPrintModal: false,
    showPrintTypeModal: false,
    showListBookModal: false,
    showDetailModal: false,
    filterBookType: "",
    params: {
      pagination: { current: 1, pageSize: 10 },
      filters: {},
      sorter: {
        field: "book_type",
        order: "ASC",
      },
    },
  })

  useEffect(() => {
    const fetchData = async (params = state.params) => {
      let book = await book_model.getBookNewBy({ params });
      const filterBookLanguage = book.data.map(item => ({
        book_table_uuid: item.book_table_uuid,
        registration_number: item.registration_number,
        book_name: item.book_name,
        book_title: item.book_title,
        category: item.category,
        book_type: item.book_type,
        sub_category: item.sub_category,
        book_language: item.book_language,
      }));
      setState({
        ...state,
        book: book.data,
        loading: false,
        enumCategory: Enum.category,
        enumSubCategory: Enum.sub_category,
        enumBookType: Enum.book_type,
        enumBookLanguage: Enum.book_language,
        total: book.total,
        books_language: filterBookLanguage,
      });
    }
    fetchData()
  }, [state.role_id, state.params])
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
  const stCategory = (rowData) => {
    let nameCategory = "";
    state.enumCategory.forEach((e) => {
      if (rowData.category == e.id) {
        nameCategory = e.name;
      }
    });
    return nameCategory;
  };
  const stSubCategory = (rowData) => {
    let enumSubCategory = "";
    state.enumSubCategory.forEach((e) => {
      if (rowData.sub_category == e.id) {
        enumSubCategory = e.name;
      }
    });
    return enumSubCategory;
  };
  const stNewBook = (rowData) => {
    let nameBook = "";
    state.enumBookType.forEach((e) => {
      if (rowData.book_type == e.id) {
        nameBook = e.name;
      }
    });
    return nameBook;
  };

  const onBookTypeFilterChange = (e) => {
    const newFilterBookType = e.value === 'all' ? '' : e.value;
    setState({
      ...state,
      filterBookType: newFilterBookType,
    });
  };
  const bookTypeOptions = [
    { label: translate.selectAll, value: 'all' },
    ...(state.enumBookType || []).map((item) => ({
      label: language === "th" ? item.name : item.en,
      value: item.id,
    }))
  ];

  const header = () => (
    <div className="p-1 flex justify-between items-center px-3">
      <label className="text-md font-light">{translate.dataTableLabel}</label>
      <div className="sm:flex items-center gap-2 inline-block">
        <div className="relative">
          <InputText
            value={state.globalFilter}
            className="h-8 w-52"
            placeholder={translate.search}
            onInput={(e) => setState({ ...state, globalFilter: e.target.value })}
            onKeyPress={(e) => {
              if (e.code === "Enter") filter();
            }}
          />
          <i className="absolute pi pi-search -translate-x-8 translate-y-2 text-slate-500 opacity-50"></i>
        </div>
        <Dropdown
          value={state.filterBookType}
          options={bookTypeOptions}
          onChange={onBookTypeFilterChange}
          placeholder={translate.selectAll}
          className="w-full"
          pt={{ root: { className: "h-8 w-52" }, input: { className: "p-1 pl-2" } }}
        />
      </div>
    </div>
  );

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

  return (
    <div>
      <Loading show={state.loading} />
      <div className="flex items-center">
        <label className="text-2xl pl-6">{translate.header}</label>
      </div>
      <div className="flex py-2 gap-4 flex-col md:flex-row divide-y md:divide-y-0 md:divide-x shadow-lg bg-slate-50 mt-4 text-xl font-black">
        <div className="w-full text-slate-600 items-center justify-center">
          <div className="flex justify-center gap-1 mb-4">
            {translate.excelNumber}
          </div>
          <div>
            <ExcelExportCategory category={state.enumCategory} sub_category={state.enumSubCategory} type={state.enumBookType} />
          </div>
        </div>
        <div className="w-full text-slate-600 items-center justify-center">
          <div className="flex justify-center gap-1 mb-4">
            {translate.excelLanguage}
          </div>
          <div>
            <ExcelExportLanguage category={state.enumCategory} sub_category={state.enumSubCategory} language={state.enumBookLanguage} type={state.enumBookType}/>
          </div>
        </div>
        <div className="w-full text-slate-600 items-center justify-center">
          <div className="flex justify-center gap-1 mb-4">
            {translate.excelBookCase}
          </div>
          <div>
            <ExcelExportType type={state.enumBookType}/>
          </div>
        </div>
      </div>
      <div className="flex justify-end pt-10">
        <div className="flex-col md:flex-row  items-center">
          <Button
            className="max-sm:hidden h-9 text-xs w-[9rem] mb-2 sm:mb-0 sm:mr-2"
            label={translate.printBook}
            icon="pi pi-book"
            severity="info"
            disabled={state.selectedBook.length > 0}
            onClick={() => setState({ ...state, showListBookModal: true })}
          />
          <Button
            className="max-sm:hidden h-9 text-xs w-[9rem] mb-2 sm:mb-0 sm:mr-2"
            label={translate.prints}
            icon="pi pi-print"
            severity="help"
            disabled={state.selectedBook.length > 0}
            onClick={() => setState({ ...state, showPrintTypeModal: true })}
          />
          <Button
            className="max-sm:hidden h-9 text-xs w-[9rem] mb-2 sm:mb-0 sm:mr-2"
            label={translate.print}
            icon="pi pi-print"
            severity="success"
            disabled={state.selectedBook.length < 1}
            onClick={() => setState({ ...state, showPrintModal: true })}
          />
        </div>
      </div>
      <div className="pt-4">
        <DataTable
          className="border-[1px] border-t-0"
          size="small"
          header={header()}
          value={state.book}
          rows={state.params.pagination.pageSize}
          totalRecords={state.total}
          responsiveLayout="stack"
          selectionMode="multiple"
          footer={footer}
          onSelectionChange={(e) => setState({ ...state, selectedBook: e.value })}
          filters={{
            global: { value: state.globalFilter, matchMode: "contains" },
            book_type: { value: state.filterBookType, matchMode: "equals" },
          }}
          filterDisplay="menu"
          dataKey="book_id"
        >
          <Column selectionMode="multiple" headerStyle={{ background: "#E2E8F0", color: "black", width: "2rem" }} />
          <Column
            header={translate.datatableNo}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            body={(row, idx) => idx.rowIndex + 1}
          />
          <Column
            header={translate.datatableRegistration}
            field="registration_number"
            headerStyle={{ background: "#E2E8F0", color: "black" }}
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
            header={translate.datatableBookType}
            field={stNewBook}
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
            field="book_date"
            header={translate.datatableCreate}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            body={(rowData) =>
              new Date(rowData.book_date).toLocaleString("th-TH", {
                timeZone: "Asia/Bangkok",
                dateStyle: "short",
                timeStyle: "short",
              })
            }
          />
          <Column
            header={translate.datatableManage}
            headerStyle={{ background: "#E2E8F0", color: "black" }}
            body={(row) => (
              <Button
                className="w-16 h-4"
                severity="secondary"
                icon="pi pi-eye"
                text
                onClick={(event) => {
                  setState({
                    ...state,
                    idBook: row.book_table_uuid,
                    showDetailModal: true
                  })
                }}
                aria-controls="popup_menu"
                aria-haspopup
              />
            )}
          />
        </DataTable>
      </div>
      {state.showPrintModal ? (
        <BarcodeBookModal
          list={state.selectedBook}
          isShow={state.showPrintModal}
          onClose={() => setState({ ...state, showPrintModal: false })}
        />
      ) : null}
      {state.showPrintTypeModal ? (
        <BarcodeModal
          list={state.enumBookType}
          isShow={state.showPrintTypeModal}
          onClose={() => setState({ ...state, showPrintTypeModal: false })}
        />
      ) : null}
      {state.showListBookModal ? (
        <ListBookModal
          list={state.enumBookType}
          isShow={state.showListBookModal}
          onClose={() => setState({ ...state, showListBookModal: false })}
        />
      ) : null}
      {state.showDetailModal ? (
        <DetailModal
          idx={state.idBook}
          isShow={state.showDetailModal}
          onClose={() => setState({ ...state, showDetailModal: false })}
        />
      ) : null}
    </div>
  )
}

export default View
