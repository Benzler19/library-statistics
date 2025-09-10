import React, { useState } from "react";
import { Dialog, Button, InputNumber } from "primereact";
import jsPDF from "jspdf";
import "./font-normal";
import * as translater from "../translator";

const BarcodeModal = (props) => {
  const [state, setState] = useState({
    pdfCount: 1,
  });

  const language = localStorage.getItem("language") || "th";
  const translate = translater.book_case.barcodeModal[language];

  const handleClose = () => {
    props.onClose();
  };

  const pdfPrint = async () => {
    const rowHeight = 8;
    const columnWidths = [35, 35, 35];
    const rowsPerTable = 13; // Rows per table
    const tablesPerPage = 2; // Number of tables per page
  
    const doc = new jsPDF();
    doc.setFont("THSARABUN_0", "normal");
    doc.setFontSize(13);
  
    const startX = 8;
    const startY = 10; 
    const headerHeight = rowHeight; 
  
    const drawTableHeader = (tableStartY) => {
      doc.setDrawColor(0, 0, 0);
      doc.rect(startX, tableStartY, columnWidths[0], headerHeight);
      doc.rect(startX + 35, tableStartY, columnWidths[1], headerHeight);
      doc.rect(startX + 70, tableStartY, columnWidths[2], headerHeight);
  
      doc.setTextColor(0, 0, 0);
      doc.text("วันที่กำหนดส่ง", startX + 10, tableStartY + 6); 
      doc.text("ผู้ยืม", startX + 48, tableStartY + 6);
      doc.text("วันส่ง", startX + 85, tableStartY + 6);
    };
  
    const drawTable = (tableStartY) => {
      let y = tableStartY;
      drawTableHeader(y);
      y += headerHeight; 
      for (let rowIndex = 0; rowIndex < rowsPerTable; rowIndex++) {
        doc.setDrawColor(0, 0, 0);
        doc.rect(startX, y, columnWidths[0], rowHeight);
        doc.rect(startX + 35, y, columnWidths[1], rowHeight);
        doc.rect(startX + 70, y, columnWidths[2], rowHeight);
        y += rowHeight;
  
        if (y + rowHeight > doc.internal.pageSize.height) {
          doc.addPage(); 
          y = startY; 
        }
      }
    };
  
    const totalPages = Math.ceil(state.pdfCount / tablesPerPage);
    let tableIndex = 0;
  
    for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
      if (pageIndex > 0) {
        doc.addPage();
      }
      let tableStartY = startY;
  
      for (let i = 0; i < tablesPerPage; i++) {
        if (tableIndex >= state.pdfCount) break; 
        drawTable(tableStartY);
        tableStartY += rowsPerTable * rowHeight + 18; 
        tableIndex++;
      }
    }
    doc.output("save", "บัตรรายการ.pdf")
    // doc.output("dataurlnewwindow");
    handleClose();
  };
  
  const handleNumberChange = (e) => {
    setState({
      ...state,
      pdfCount: e.value, 
    });
  };

  return (
    <div>
      <Dialog
        header={translate.printBarcodeCate}
        visible={props.isShow}
        onHide={handleClose}
        className="w-[60vh]"
        draggable={false}
        footer={() => (
          <>
            <Button
              severity="primary"
              className={"h-8"}
              label={translate.confirm}
              onClick={pdfPrint}
            />
            <Button
              severity="secondary"
              outlined
              className={"h-8"}
              label={translate.cancel}
              onClick={handleClose}
            />
          </>
        )}
      >
        <div className="flex flex-col gap-3">
          <div className="mt-4">
            <label>{translate.printCountList}</label>
            <InputNumber
              value={state.pdfCount}
              onValueChange={handleNumberChange}
              min={1}
              max={20}
              showButtons
              step={1}
              buttonLayout="horizontal"
              className="w-full"
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default BarcodeModal;
