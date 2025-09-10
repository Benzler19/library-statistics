import React, { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { DataTable, Column, Button, InputText } from "primereact";
import { UserModel, BorrowModel, BorrowBookModel } from "../../models";
import { Enum } from "../../components/customComponent";
import * as translater from "./components/translater-detail";
const user_model = new UserModel();
const borrow_model = new BorrowModel();
const borrow_book_model = new BorrowBookModel();
const Detail = ({ match }) => {
  const router = useHistory();
  const [state, setState] = useState({
    globalFilter: "",
    loading: false,
  });
  const language = localStorage.getItem("language") || "th";
  const translate = translater.layout[0][language];

  useEffect(() => {
    const fetchData = async () => {
      const code = match.params.id;
      const borrow = await borrow_book_model.getBorrowBookById({ borrow_table_uuid: code });
      let { member_table_uuid, member_name, borrow_date, set_date, revert_date, prefix_id, role_name, email, tel } = borrow.data[0] || {};
      setState({ ...state, member_table_uuid, member_name, borrow_date, set_date, prefix_id, role_name, email, tel, book: borrow.data });
    };
    fetchData();
  }, []);

  const enumPrefix = (data) => {
    let prefix = (Enum.prefix.find((val) => data == val.id) || {}).name;
    return prefix;
  };


  const convert_format = (date) => {
    let formattedDate ;
    if (date) {
    formattedDate = new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } else {
    formattedDate = "-";
  }
    return formattedDate;
  };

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
  );
  return (
    <div>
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
          <div className="col-span-4 grid"></div>
        </div>
      </div>
      <div className="pt-7">
        <div className="flex flex-col">
          <label className="text-xl font-bold">{` ${translate.borrowedItems}`}</label>
          <div className="grid grid-cols-12">
            <div className="col-span-12 lg:col-span-7 grid grid-cols-1 lg:grid-cols-3">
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
        <Button
          // className="h-6 text-xs w-[8rem] mb-2 sm:mb-0 sm:mr-2"
          label={`${translate.cancel}`}
          // icon="pi pi-plus"
          severity="danger"
          onClick={() => router.push("/borrow")}
        />
      </div>
    </div>
  );
};

export default Detail;
