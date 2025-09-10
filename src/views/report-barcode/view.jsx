import React, { useState } from "react"
import { useHistory } from "react-router-dom"
import { Dropdown, Button} from "primereact"
import { BookModel } from "../../models"
import { useEffect } from "react"
import { Enum, Loading } from "../../components/customComponent"
import { BarcodeModal,  ListBookModal, ExcelExportLanguage, ExcelExportType, ExcelExportCategory } from "./components"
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

  return (
    <div>
      <Loading show={state.loading} />
      <div className="flex items-center">
        <label className="text-2xl pl-6">{translate.header}</label>
      </div>

      <div className="flex justify-end pt-10">
        <div className="flex-col md:flex-row  items-center">
          <Button
            className="max-sm:hidden h-9 text-xs w-[9rem] mb-2 sm:mb-0 sm:mr-2"
            label={translate.printBook}
            icon="pi pi-book"
            severity="info"
            onClick={() => setState({ ...state, showListBookModal: true })}
          />
          <Button
            className="max-sm:hidden h-9 text-xs w-[9rem] mb-2 sm:mb-0 sm:mr-2"
            label={translate.prints}
            icon="pi pi-print"
            severity="help"
            onClick={() => setState({ ...state, showPrintTypeModal: true })}
          />
        </div>
      </div>
      <div className="pt-4">
        <div className="flex py-2 gap-4 flex-col md:flex-row divide-y md:divide-y-0 md:divide-x shadow-lg bg-slate-50 mt-4 text-xl font-black items-center h-96">
          <div className="w-full text-slate-600 justify-center ">
            <img src="/image/excel.png" className=" ml-48 mb-4" />
            <div className="flex justify-center gap-1 mb-4">
              {translate.excelNumber}
            </div>
            <div>
              <ExcelExportCategory category={state.enumCategory} sub_category={state.enumSubCategory} type={state.enumBookType} />
            </div>
          </div>
          <div className="w-full text-slate-600 justify-center">
            <img src="/image/excel.png" className=" ml-48 mb-4" />
            <div className="flex justify-center gap-1 mb-4">
              {translate.excelLanguage}
            </div>
            <div>
              <ExcelExportLanguage category={state.enumCategory} sub_category={state.enumSubCategory} language={state.enumBookLanguage} type={state.enumBookType} />
            </div>
          </div>
          <div className="w-full text-slate-600 justify-center">
            <img src="/image/excel.png" className=" ml-48 mb-4" />
            <div className="flex justify-center gap-1 mb-4">
              {translate.excelBookCase}
            </div>
            <div>
              <ExcelExportType type={state.enumBookType} />
            </div>
          </div>
        </div>
      </div>
      {state.showListBookModal ? (
        <ListBookModal
          list={state.enumBookType}
          isShow={state.showListBookModal}
          onClose={() => setState({ ...state, showListBookModal: false })}
        />
      ) : null}
      {state.showPrintTypeModal ? (
        <BarcodeModal
          list={state.enumBookType}
          isShow={state.showPrintTypeModal}
          onClose={() => setState({ ...state, showPrintTypeModal: false })}
        />
      ) : null}
    </div>
  )
}

export default View
