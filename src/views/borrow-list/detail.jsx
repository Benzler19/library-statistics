import React, { useEffect, useState, useRef } from "react"
import { useHistory } from "react-router-dom"
import { DataTable, Column, Button, InputText, FileUpload, ProgressBar, Image, RadioButton, Toast } from "primereact"
import {  BorrowModel, BorrowBookModel, AttachmentModel, FeeModel } from "../../models"
import { Enum, checkSubmit } from "../../components/customComponent"
import * as translater from "./components/translater-detail"
import Resizer from "react-image-file-resizer"
import Swal from "sweetalert2"
const borrow_model = new BorrowModel()
const borrow_book_model = new BorrowBookModel()
const attachment_model = new AttachmentModel()
const fee_model = new FeeModel()
const Detail = ({ match }) => {
  const router = useHistory()
  const [state, setState] = useState({
    globalFilter: "",
    loading: false,
    checkPlay: "0",
    imgPlay: "",
    fee: 0
  })
  const language = localStorage.getItem("language") || "th"
  const translate = translater.layout[0][language]
  const code = match.params.id
  const toast = useRef(null)
  useEffect(() => {
    const fetchData = async () => {
      const borrow = await borrow_book_model.getBorrowBookById({borrow_table_uuid: code,})
      const attachment = await attachment_model.getAttachmentByRefId({ref_id: code,})
      const fees = await fee_model.getFeeBy()
      let {fee} = fees.data[0] || {}
      let { member_table_uuid, member_name, borrow_date, set_date, revert_date, prefix_id, role_name, email, tel, count_day, checkPlay, imgPlay } =
        borrow.data[0] || {}
      setState({
        ...state,
        member_table_uuid,
        member_name,
        borrow_date,
        set_date,
        prefix_id,
        role_name,
        email,
        tel,
        count_day,
        checkPlay: checkPlay ? checkPlay : 0,
        imgPlay: attachment.data[0]?.base64,
        book: borrow.data,
        fee,
      })
    }
    fetchData()
  }, [])

  const enumPrefix = (data) => {
    let prefix = (Enum.prefix.find((val) => data == val.id) || {}).name
    return prefix
  }

  const convert_format = (date) => {
    const [datePart, timePart] = (date ?? "").split("T")
    const [year, month, day] = datePart.split("-")
    let formattedDate = ""
    if (date) {
      formattedDate = `${day}/${month}/${year}`
    } else {
      formattedDate = "-"
    }
    return formattedDate
  }

  const header = () => (
    <div className="p-1 flex justify-between items-center px-3 ">
      <label className="text-md font-light">{`${translate.bookList}`}</label>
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

  const headerTemplate = (options) => {
    const { className, chooseButton, uploadButton, cancelButton } = options

    return (
      <div
        className={className}
        style={{
          backgroundColor: "transparent",
          display: "flex",
          alignItems: "center",
        }}
      >
        {chooseButton}
      </div>
    )
  }

  const seveData = async () => {
    const data = {
      borrow_table_uuid: code,
      checkPlay: state.checkPlay,
      imgPlay: state.imgPlay,
    }
    if (checkSubmit([{ name: state.imgPlay, detail: translate.proofOfPayment }], toast)) {
      Swal.fire({
        title: translate.warn.checkConfirm,
        icon: "warning",
        showCancelButton: true,
      }).then(async ({ value }) => {
        if (value) {
          let res
          res = await borrow_model.updateCheckPlayById(data)
          if (res.require) {
            Swal.fire({
              title: state.check_ins === 0 ? translate.warn.itemSave : translate.warn.itemSave,
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              router.push("/borrow", { id: code })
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

  const convertImg = (e) => {
    const file = e.target.files[0]
    new Promise((resolve) => {
      Resizer.imageFileResizer(
        file,
        300,
        300,
        "JPEG",
        100,
        0,
        (uri) => {
          setState((prevState) => ({
            ...prevState,
            imgPlay: uri,
            checkPlay: 1,
          }))
        },
        "base64"
      )
    })
  }

  return (
    <div>
      <Toast ref={toast} />
      <div className="flex items-center">
        <img src="/image/list-b.png" className="w-14" alt="" />
        <label className="text-2xl pl-6">{` ${translate.borrowingDetails || ""}`}</label>
      </div>
      <div className="pt-4">
        <label className="text-xl font-bold">{` ${translate.memberInfo || ""}`}</label>
        <div className="grid grid-cols-12">
          <div className="lg:col-span-2 col-span-12 flex flex-col items-center">
            {/* <div className="flex flex-col items-center"> */}
            <img src="/image/muangyang.png" className="rounded-full w-40 mt-5" alt="" />
            {/* </div> */}
          </div>
          <div className="col-span-12 lg:col-span-6 grid grid-cols-1 lg:grid-cols-2">
            <div className="pt-10 pl-6">
              {` ${translate.name}`}:{` ${enumPrefix(state.prefix_id)}${state.member_name || ""}`}
            </div>
            <div className="lg:pt-10 pl-6 pt-3">
              {` ${translate.memberId}`}:{` ${state.member_table_uuid || ""}`}
            </div>
            <div className="pt-3 pl-6">{` ${translate.classLevel}`}: -</div>
            <div className="pt-3 pl-6">
              {` ${translate.memberType}`}:{` ${state.role_name || ""}`}
            </div>
            <div className="pt-3 pl-6">
              {` ${translate.telephone}`}:{` ${state.tel || "-"}`}
            </div>
            <div className="pt-3 pl-6">
              {` ${translate.email}`}:{` ${state.email || "-"}`}
            </div>
          </div>
          <div className="col-span-4 grid">
            <div className="pt-3 pl-6">
              {/* <label>หลักฐานการชำระ</label> */}
              <div>
                <div className="flex flex-wrap gap-3">
                  <div className="flex align-items-center">
                    <RadioButton
                      inputId="ingredient1"
                      name={translate.notYetPaid}
                      value="0"
                      onChange={(e) =>
                        setState((prevState) => ({
                          ...prevState,
                          checkPlay: e.value,
                        }))
                      }
                      checked={state.checkPlay == "0"}
                    />
                    <label htmlFor="ingredient1" className="ml-2">
                      {translate.notYetPaid}
                    </label>
                  </div>
                  <div className="flex align-items-center">
                    <RadioButton
                      inputId="ingredient2"
                      name={translate.paymentMade}
                      value="1"
                      onChange={(e) =>
                        setState((prevState) => ({
                          ...prevState,
                          checkPlay: e.value,
                        }))
                      }
                      checked={state.checkPlay == "1"}
                    />
                    <label htmlFor="ingredient2" className="ml-2">
                      {translate.paymentMade}
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div className=" pl-6">
              <label>{translate.proofOfPayment}</label>
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    convertImg(e)
                  }}
                  capture="camera"
                  className="upload-file"
                />

                <div
                  className="mt-2"
                  style={{
                    position: "absolute",
                    zIndex: 1,
                  }}
                >
                  <Image
                    src={state.imgPlay}
                    alt="Image"
                    preview
                    width="85"
                    pt={{
                      preview: {
                        style: {
                          width: "40rem",
                          height: "auto",
                        },
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pt-7">
        <div className="flex flex-col">
          <label className="text-xl font-bold">{` ${translate.borrowedItems}`}</label>
          <div className="grid grid-cols-12">
            <div className="col-span-12 lg:col-span-7 grid grid-cols-1 lg:grid-cols-4">
              <div className="pt-4 pl-6">
                {` ${translate.borrowDate}:`}
                {` ${convert_format(state.borrow_date)}`}
              </div>
              <div className="pt-4 pl-6">
                {` ${translate.dueDate}:`}
                {` ${convert_format(state.set_date)}`}
              </div>
              <div className="pt-4 pl-6">
                {` ${translate.returnDate}:`}
                {` ${convert_format(state.revert_date)} `}
              </div>
              <div className="pt-4 pl-6 text-red-600">
                {` ${translate.lateFees}:`}
                {` ${state.count_day * state.fee} ${translate.currency}`}
              </div>
            </div>
          </div>
          <div className="overflow-hidden rounded-t-xl pt-4">
            <DataTable
              className="border-[1px] border-t-0 "
              header={header}
              size="small"
              value={state.book}
              globalFilter={state.globalFilter}
              responsiveLayout="stack"
              pt={{ header: { className: "p-0 bg-white" } }}
            >
              <Column
                header={`${translate.no}`}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                style={{ width: "2rem" }}
                body={(row, idx) => idx.rowIndex + 1}
              />
              <Column
                header={`${translate.image}`}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                headerClassName="text-center"
                style={{ width: "14rem" }}
                body={(row) => (
                  <div>
                    {row.book_img ? (
                      <img alt="book" src={row.book_img} style={{ height: "120px" }} />
                    ) : (
                      <i className="pi pi-image" style={{ fontSize: "2rem", color: "gray" }}></i>
                    )}
                  </div>
                )}
              />
              <Column
                header={`${translate.bookTitle}`}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                style={{ width: "18rem" }}
                field="book_name"
              />
              <Column
                header={`${translate.bookId}`}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                style={{ width: "10rem" }}
                field="book_id"
              />
              <Column
                header={`${translate.category}`}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                style={{ width: "10rem" }}
                body={(row) => (Enum.category.find((val) => row.category === val.id) || {}).name}
              />
              <Column
                header={`${translate.subCategory}`}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                style={{ width: "12rem" }}
                body={(row) => (Enum.sub_category.find((val) => row.sub_category === val.id) || {}).name}
              />
              <Column
                header={`${translate.details}`}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                style={{ width: "16rem" }}
                body={(row) => (
                  <div>
                    {`ผู้แต่ง: ${row.book_author}`}
                    <br />
                    {`ISBN: ${row.book_isbn}`}
                    <br />
                    {`ราคา: ${row.book_price}`}
                    <br />
                    {`พิมพ์ครั้งที่: ${row.book_create}`}
                    <br />
                    {`จำนวนหน้า: ${row.book_page}`}
                    <br />
                    {`สำนักพิมพ์: ${row.book_ref}`}
                    <br />
                  </div>
                )}
              />
              <Column
                header={`${translate.quantity}`}
                headerStyle={{ background: "#E2E8F0", color: "black" }}
                field="quantity"
                style={{ width: "6rem" }}
              />
            </DataTable>
          </div>
        </div>
      </div>
      <div className="flex justify-end pt-10">
        <Button label={`${translate.save}`} severity="Success" className="m-2" onClick={(e) => seveData()} />
        <Button label={`${translate.cancel}`} severity="danger" className="m-2" onClick={() => router.push("/borrow-list")} />
      </div>
    </div>
  )
}

export default Detail
