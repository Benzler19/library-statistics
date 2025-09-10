import React, { useState } from "react"
import { Dialog, Button } from "primereact"
import jsPDF from "jspdf"
import "jspdf-autotable"
import JsBarcode from "jsbarcode"
import "./font-normal"
import * as translater from "../translator"

const BarcodeModal = (props) => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.book_case.barcodeModal[language]
  const handleClose = () => {
    props.onClose()
  }
  const bookTypeMapping = {
    1: "หนังสือ",
    2: "วารสาร",
    3: "โสตทัศนวัสดุ",
  }
  const pdfPrint = async (arrayData) => {
    const date = new Date()
    const newDate = new Date(date)
    newDate.setFullYear(date.getFullYear() + 3)
    const doc = new jsPDF()
    doc.setFont("THSARABUN_0", "normal")
    const startX = 15
    const startY = 5
    const cellWidth = 38
    const cellHeight = 25
    const marginX = 10
    const marginY = 0
    const fontSize = 10
    let currentX = startX
    let currentY = startY + cellHeight + fontSize
    let totalHeight = 0
    arrayData.forEach((item, index) => {
      const imageWidth = 3
      const bookTypeName = bookTypeMapping[item.book_type] || ""
      const textX = currentX + imageWidth 
      doc.text(`ประเภท ${bookTypeName}`, textX, currentY - cellHeight + 5)
      doc.rect(currentX, currentY - cellHeight, cellWidth, cellHeight)
      const imageHeight = 5
      const barcodeX = currentX + 1
      const barcodeY = currentY - cellHeight + imageHeight
      const barcodeWidth = 35
      const barcodeHeight = 18
      const canvas = document.createElement("canvas")
      JsBarcode(canvas, item.book_type.toString(), {
        format: "CODE128",
        displayValue: false,
      })
      const barcodeDataURL = canvas.toDataURL()

      doc.addImage(barcodeDataURL, "PNG", barcodeX, barcodeY + 1, barcodeWidth, barcodeHeight)
      totalHeight += cellHeight + marginY + fontSize
      currentX += cellWidth + marginX
      if ((index + 1) % 4 === 0) {
        currentX = startX
        currentY += cellHeight + marginY + fontSize
      }
    })
    doc.output("save", "บาร์โค้ดหมวดหมู่.pdf")
    // doc.output("dataurlnewwindow");
    handleClose()
  }

  return (
    <div>
      <Dialog
        header={translate.printBarcodeCate}
        visible={props.isShow}
        onHide={() => handleClose()}
        className="w-[60vh] "
        draggable={false}
        footer={() => (
          <>
            <Button severity="primary" className={"h-8"} label={translate.confirm} onClick={() => pdfPrint(props.list)} />
            <Button type="" severity="secondary" outlined className={" h-8"} label={translate.cancel} onClick={() => handleClose()} />
          </>
        )}
        pt={{ header: { className: "text-center p-y" }, content: { className: "" }, closeButton: { className: "hidden" } }}
      >
        <div className="flex justify-between">
          <label>{translate.printData}</label>
        </div>
        <div className="grid grid-cols-3 justify-between">
          {props.list.map((item, idx) => (
            <label key={idx}>{bookTypeMapping[item.book_type] || "Unknown Type"}</label>
          ))}
        </div>
      </Dialog>
    </div>
  )
}

export default BarcodeModal
