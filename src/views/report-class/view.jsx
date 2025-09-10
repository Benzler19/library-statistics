import React, { useState } from "react"
import { Button, Card } from "primereact"
import { BookModel } from "../../models"
import { useEffect } from "react"
import { Enum, Loading } from "../../components/customComponent"
import { ExcelClassDay, ExcelClassMonth, ExcelMemberDay, ExcelMemberMonth } from "./components"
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
      <div className="pt-4 items-center grid grid-cols-1 sm:grid-cols-1  gap-4">
        <Card>
          <div className="col-span-1">
            <div className="flex flex-wrap justify-center">
              {/* Excel 1 */}
              <div className="w-full md:w-1/2 text-slate-600 flex justify-center items-center mb-4">
                <div className="flex flex-col justify-center items-center">
                  <img
                    src="/image/excel.png"
                    className="w-32 h-32 mb-4"
                    alt="Excel Image"
                  />
                  <div className="flex justify-center gap-1 mb-4">
                    {translate.excelMemberDaily}
                  </div>
                  <div>
                    <ExcelMemberDay />
                  </div>
                </div>
              </div>
              {/* Excel 2 */}
              <div className="w-full md:w-1/2 text-slate-600 flex justify-center items-center mb-4">
                <div className="flex flex-col justify-center items-center">
                  <img
                    src="/image/excel.png"
                    className="w-32 h-32 mb-4"
                    alt="Excel Image"
                  />
                  <div className="flex justify-center gap-1 mb-4">
                    {translate.excelMemberMonthly}
                  </div>
                  <div>
                    <ExcelMemberMonth />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <hr className="mt-2 mb-2" />
          <div className="flex flex-wrap justify-center">
            {/* Excel 3 */}
            <div className="w-full md:w-1/2 text-slate-600 flex justify-center items-center mb-4">
              <div className="flex flex-col justify-center items-center">
                <img
                  src="/image/excel.png"
                  className="w-32 h-32 mb-4"
                  alt="Excel Image"
                />
                <div className="flex justify-center gap-1 mb-4">
                  {translate.excelClassDaily}
                </div>
                <div>
                  <ExcelClassDay />
                </div>
              </div>
            </div>
            {/* Excel 4 */}
            <div className="w-full md:w-1/2 text-slate-600 flex justify-center items-center mb-4">
              <div className="flex flex-col justify-center items-center">
                <img
                  src="/image/excel.png"
                  className="w-32 h-32 mb-4"
                  alt="Excel Image"
                />
                <div className="flex justify-center gap-1 mb-4">
                  {translate.excelClassMonthly}
                </div>
                <div>
                  <ExcelClassMonth />
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

    </div>
  )
}

export default View
