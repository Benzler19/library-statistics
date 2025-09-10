import React, { useState, useRef } from "react"
import { Dialog, Button, InputText, Dropdown, Toast, InputNumber, Calendar, AutoComplete } from "primereact"
import { useEffect } from "react"
import { RoleModel, UserModel, BookModel, BorrowBookModel, BorrowModel } from "../../../models"
import { Enum, checkSubmit } from "../../../components/customComponent"
import Swal from "sweetalert2"
import useScanDetection from "use-scan-detection"
import * as translater from "./translater"
const user_model = new UserModel()
const book_model = new BookModel()
const borrow_book_model = new BorrowBookModel()
const borrow_model = new BorrowModel()
const Modal = (props) => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.layout[1].modal[language]
  const { type, id, status_borrow } = props
  const [valueSearch, setValueSearch] = useState(null)
  const [itemSearch, setItemSearch] = useState(null)
  const [countries, setCountries] = useState([])

  const [state, setState] = useState({
    user_id: "",
    member_id: "",
    borrow_date: new Date(),
    set_date: "",
    barCode: "",
    enumCategory: Enum.category,
    enumSubCategoryAll: Enum.sub_category,
    book_all: [],
    inputs: [
      {
        category: "",
        sub_category: "",
        book_table_uuid: "",
        quantity: 1,
        enumSubCategory: [],
        book: [],
      },
    ],
    loading: false,
    // book: [],
    check_ins: 0,
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const user_all = await user_model.getUserBy()
    const book_all = await book_model.getBookBy()
    setState((prevState) => ({
      ...prevState,
      user_all: user_all.data,
      prefix: Enum.prefix,
      check_ins: type,
      enumCategory: Enum.category,
      // enumSubCategory: Enum.sub_category,
      book_all: book_all.data,
    }))
    setCountries(book_all.data)

    if (type == 1) {
      const borrow_book = await borrow_book_model.getBorrowBookBy({
        borrow_table_uuid: id,
      })
      const borrow = await borrow_model.getBorrowById({
        borrow_table_uuid: id,
      })
      let { user_id, member_table_uuid, borrow_date, set_date } = borrow.data[0] || {}
      setState((prevState) => ({
        ...prevState,
        user_id,
        member_id: member_table_uuid,
        borrow_date,
        set_date,
        inputs: borrow_book.data,
      }))
    }
  }
  const filterSubCategories = (categoryId) => {
    const startId = (categoryId - 1) * 10 + 1
    const endId = startId + 9
    return Enum.sub_category.filter((subCat) => {
      const subCatId = parseInt(subCat.id)
      return subCatId >= startId && subCatId <= endId
    })
  }

  useScanDetection({
    onComplete: (code) => {
      const trimmedCode = code.slice(0, -3)
      setState({
        ...state,
        barCode: trimmedCode,
      })
      if (!valueSearch) {
        fetchBook(trimmedCode)
      }
    },
  })

  const fetchBook = async (barCode) => {
    try {
      const book = await book_model.getBookBy({
        book_id: barCode,
      })
      const book_all = await book_model.getBookBy()
      const sub_category_filter = await filterSubCategories(book.data[0].category)
      const book_filter = book_all.data.filter((row) => row.sub_category == book.data[0].sub_category)
      const existingBookIndex = state.inputs.findIndex((row) => row.book_table_uuid == book.data[0].book_table_uuid)
      if (existingBookIndex != -1) {
        const updatedInputs = [...state.inputs]
        updatedInputs[existingBookIndex].quantity += 1
        setState({
          ...state,
          inputs: updatedInputs,
        })
      } else {
        setState({
          ...state,
          inputs: [
            ...(state.inputs[0]?.book_table_uuid === "" ? [] : state.inputs),
            {
              category: book.data[0].category,
              sub_category: book.data[0].sub_category,
              book_table_uuid: book.data[0].book_table_uuid,
              quantity: 1,
              enumSubCategory: sub_category_filter,
              book: book_filter,
            },
          ],
        })
      }
    } catch (error) {
      console.error("Error fetching book:", error)
    }
  }

  const toast = useRef(null)

  const handleClose = () => {
    props.onClose()
  }
  const handleSubmit = (e) => {
    e.preventDefault()
    const extractedData = state.inputs
      .filter((item) => item.book_table_uuid !== "")
      .map((item) => ({
        book_table_uuid: item.book_table_uuid,
        quantity: item.quantity,
      }))

    const dataObject = {
      user_id: state.user_id,
      member_table_uuid: state.member_id,
      borrow_date: state.borrow_date,
      set_date: state.set_date,
      status_borrow: 1,
      book: extractedData,
    }

    if (
      checkSubmit(
        [
          { name: state.user_id, detail: translate.warn.name },
          {
            name: type == 0 ? state.inputs[0].book : state.inputs,
            detail: translate.warn.bookData,
          },
          { name: state.set_date, detail: translate.warn.setDate },
        ],
        toast
      )
    ) {
      Swal.fire({
        title: translate.warn.checkConfirm,
        icon: "warning",
        showCancelButton: true,
      }).then(async ({ value }) => {
        if (value) {
          let res
          state.check_ins == 0
            ? (res = await borrow_book_model.insertBorrowBook(dataObject))
            : (res = await borrow_book_model.updateBorrowBookById({
                ...dataObject,
                borrow_table_uuid: id,
              }))
          if (res.require) {
            Swal.fire({
              title: state.check_ins === 0 ? translate.warn.itemSave : translate.warn.itemSave,
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              location.reload()
            })
          } else {
            setState({ ...state, loading: false })
            Swal.fire({
              title: translate.warn.unableSave.title,
              text: translate.warn.unableSave.text,
              icon: "error",
            })
          }
        }
      })
    }
  }

  const handleMemberId = async (id) => {
    const user = await user_model.getUserById({
      user_id: id,
    })
    setState((prevState) => ({
      ...prevState,
      member_id: user.data[0].member_id,
    }))
  }

  const filterBook = async (subId) => {
    try {
      const book = await book_model.getBookBy({
        sub_category: subId,
      })
      return book.data
    } catch (error) {
      console.error("Error fetching books:", error)
      return []
    }
  }

  const handleInputChange = (index, fieldName, value) => {
    const newInputs = [...state.inputs]
    newInputs[index][fieldName] = value
    setState({ ...state, inputs: newInputs })
  }

  const handleAddInput = () => {
    setState({
      ...state,
      inputs: [...state.inputs, { category: "", sub_category: "", book_table_uuid: "", quantity: 0 }],
    })
  }

  const handleRemoveInput = (index) => {
    const newInputs = [...state.inputs]
    newInputs.splice(index, 1)
    setState({ ...state, inputs: newInputs })
  }

  const handleIncrement = (index) => {
    const inputs = [...state.inputs]
    if (inputs[index]) {
      inputs[index].quantity += 1
      setState({ ...state, inputs: inputs })
    }
  }
  const handleDecrement = (index) => {
    const inputs = [...state.inputs]
    if (inputs[index] && inputs[index].quantity > 1) {
      inputs[index].quantity -= 1
      setState({ ...state, inputs: inputs })
    }
  }

  const search = (event) => {
    setTimeout(() => {
      let _itemSearch

      if (!event.query.trim().length) {
        _itemSearch = countries
      } else {
        _itemSearch = countries.filter((country) => {
          return country.book_id.toString().toLowerCase().startsWith(event.query.toLowerCase())
        })
      }

      setItemSearch(_itemSearch)
    }, 250)
  }

  const handleDateSelect = (date) => {
    const nowDate = new Date()
    nowDate.setHours(0, 0, 0, 0)
    const selectedDate = new Date(date)
    selectedDate.setHours(0, 0, 0, 0)
    if (selectedDate < nowDate) {
      toast.current.show({ severity: "warn", summary: "เลือกเวลาให้ถูกต้อง", detail: "Please select a valid date." })
      setState({ ...state, set_date: nowDate })
      return
    }
    setState({ ...state, set_date: date })
  }

  return (
    <div>
      <Toast ref={toast} />
      <Dialog
        header={`${state.check_ins == 1 ? translate.title.titleModalEdit : translate.title.titleModalAdd}`}
        maximizable
        visible={props.isShow}
        onHide={() => handleClose()}
        className="w-[100vh] h-[80vh] "
        draggable={false}
        footer={() => (
          <>
            <Button tabIndex="-1" severity="primary" className={"h-8"} label={translate.save} onClick={handleSubmit} disabled={status_borrow == 2} />
            <Button type="" severity="secondary" outlined className={" h-8"} label={translate.cancel} onClick={() => handleClose()} tabIndex="-1" />
          </>
        )}
        pt={{
          header: { className: "text-center pb-0" },
          content: { className: "" },
          closeButton: { className: "hidden" },
        }}
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="mt-2">
            <label>
              {translate.name} <i className="text-red-600">* </i>
            </label>
            <Dropdown
              className={"p-inputtext-sm col-12 p-0 w-full mt-1 mb-2 rounded-full"}
              value={state.user_id}
              options={state.user_all}
              onChange={(e) => {
                setState({
                  ...state,
                  user_id: e.target.value,
                })
                handleMemberId(e.target.value)
              }}
              optionLabel={(row) => {
                return row.firstname + " " + row.lastname
              }}
              optionValue="user_id"
              placeholder=""
              filter
              tabIndex="-1"
            />
          </div>
          <div className="mt-2">
            <label>
              {translate.code} <i className="text-red-600">* </i>
            </label>
            <InputText className="p-inputtext-sm w-full mt-1 mb-2 rounded-full" value={state.member_id || ""} placeholder="" disabled />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="mt-2">
            <label>{translate.borrowDate}</label>
            <Calendar
              id="buttondisplay"
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              showIcon
              value={new Date(state.borrow_date)}
              disabled
              dateFormat="dd/mm/yy"
            />
          </div>
          <div className="mt-2">
            <label>
              {translate.setDate} <i className="text-red-600">* </i>
            </label>
            <Calendar
              id="buttondisplay"
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              showIcon
              value={new Date(state.set_date)}
              onChange={(e) => handleDateSelect(e.value)}
              dateFormat="dd/mm/yy"
              tabIndex="-1"
            />
          </div>
        </div>
        <hr className="mt-2 mb-2" />

        <div className="p-mr-2 p-input">
          <label className="">{translate.search}</label>
          <div className="p-inputgroup">
            <span className="p-inputgroup-addon p-inputtext-sm mt-1 mb-2 ">
              <i className="pi pi-search"></i>
            </span>
            <AutoComplete
              placeholder={translate.search}
              field={(row) => {
                return row.book_id + " " + row.book_name
              }}
              id="book_table_uuid"
              value={valueSearch}
              suggestions={itemSearch}
              completeMethod={search}
              onChange={(e) => {
                setValueSearch(e.value)
              }}
              onSelect={(e) => {
                fetchBook(e.value.book_id)
                setValueSearch("")
              }}
              className="p-inputtext-sm w-full mt-1 mb-2 rounded-full"
              tabIndex="-1"
              icon="pi pi-search"
            />
          </div>
        </div>
        {state.inputs.map((input, index) => (
          <div key={index} className="grid grid-cols-4 gap-2">
            <div>
              <label className="">{translate.category}</label>
              <Dropdown
                className={"p-inputtext-sm col-12 p-0 w-full mt-1 mb-2 rounded-full"}
                value={input.category}
                options={state.enumCategory}
                onChange={(e) => {
                  const selectedCategoryId = e.target.value
                  const filteredSubCategories = filterSubCategories(selectedCategoryId)
                  setState((prevState) => ({
                    ...prevState,
                    inputs: prevState.inputs.map((inputItem, i) => {
                      if (i === index) {
                        return {
                          ...inputItem,
                          category: selectedCategoryId,
                          sub_category: "",
                          enumSubCategory: filteredSubCategories,
                        }
                      }
                      return inputItem
                    }),
                  }))
                }}
                optionLabel="name"
                optionValue="id"
                placeholder=""
                tabIndex="-1"
                disabled
              />
            </div>
            <div>
              <label>{translate.subCategories}</label>
              <Dropdown
                className={"p-inputtext-sm col-12 p-0 w-full mt-1 mb-2 rounded-full"}
                value={input.sub_category}
                options={input.enumSubCategory ? input.enumSubCategory : state.enumSubCategoryAll}
                onChange={async (e) => {
                  const selectedSubCategoryId = e.target.value
                  const filteredBook = await filterBook(selectedSubCategoryId)
                  handleInputChange(index, "sub_category", selectedSubCategoryId)
                  setState((prevState) => ({
                    ...prevState,
                    inputs: prevState.inputs.map((inputItem, i) => {
                      if (i === index) {
                        return {
                          ...inputItem,
                          sub_category: selectedSubCategoryId,
                          book: filteredBook,
                        }
                      }
                      return inputItem
                    }),
                  }))
                }}
                optionLabel="name"
                optionValue="id"
                placeholder=""
                tabIndex="-1"
                disabled
              />
            </div>
            <div>
              <label className="">{translate.book}</label>
              <Dropdown
                className={"p-inputtext-sm col-12 p-0 w-full mt-1 mb-2 rounded-full"}
                value={input.book_table_uuid}
                options={input.book || state.book_all}
                onChange={async (e) => {
                  const selectedBookId = e.target.value
                  handleInputChange(index, "book_table_uuid", selectedBookId)
                }}
                optionLabel="book_name"
                optionValue="book_table_uuid"
                placeholder=""
                tabIndex="-1"
                disabled
              />
            </div>
            <div className=" justify-center items-center grid grid-cols-4 gap-2">
              <button
                className="p-1 ml-1 text-sm text-gray-500 rounded-md hover:bg-gray-100 focus:outline-none focus:ring focus:border-blue-300"
                onClick={() => handleDecrement(index)}
                tabIndex="-1"
              >
                <i className="pi pi-minus"></i>
              </button>
              <input
                id="horizontal-buttons"
                step="1"
                min={1}
                className="p-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring focus:border-blue-300"
                value={input.quantity}
                onChange={(e) => {
                  handleInputChange(index, "quantity", e.target.value)
                }}
                tabIndex="-1"
              />
              <button
                className="p-1 ml-1 text-sm text-gray-500 rounded-md hover:bg-gray-100 focus:outline-none focus:ring focus:border-blue-300"
                onClick={() => handleIncrement(index)}
                tabIndex="-1"
              >
                <i className="pi pi-plus"></i>
              </button>
              <Button icon="pi pi-trash" rounded text aria-label="Filter" severity="danger" onClick={() => handleRemoveInput(index)} tabIndex="-1" />
            </div>
          </div>
        ))}
        <Button icon="pi pi-plus" rounded text aria-label="Filter" severity="success" onClick={handleAddInput} tabIndex="-1" />
      </Dialog>
    </div>
  )
}

export default Modal
