import React, { useState } from "react"
import { Dialog } from "primereact"
import { useHistory } from "react-router-dom/"
import * as translater from "./translater"
import { UserModel } from "../models"

const HeaderSearch = (props) => {
  const language = localStorage.getItem("language") || "th"
  const translate = translater.layout[2].headerSearch[language]

  const initialModal = [
    {
      title: translate.homeTitle,
      path: "/",
      data: [{ description: translate.home, path: "/" }],
    },
    {
      title: translate.memberTitle,
      path: "/member",
      data: [{ description: translate.member, path: "/member" }],
    },
    {
      title: translate.borrowTitle,
      path: "/borrow",
      data: [{ description: translate.borrow, path: "/borrow" }],
    },
    {
      title: translate.eLearningTitle,
      path: "/e-learning",
      data: [{ description: translate.eLearning, path: "/e-learning" }],
    },
    {
      title: translate.permissionTitle,
      path: "/permission",
      data: [{ description: translate.permission, path: "/permission" }],
    },
    {
      title: translate.bookTitle,
      path: "/book",
      data: [{ description: translate.book, path: "/permission" }],
    },
  ]
  const filterModal = () => {
    const filteredModal = []

    modal.forEach((item) => {
      const title = item.title.toLowerCase()
      const titleMatch = title.includes(searchTerm.toLowerCase())

      item.data.forEach((subItem, index) => {
        const description = subItem.description.toLowerCase()
        const path = subItem.path.toLowerCase()
        const searchTermLower = searchTerm.toLowerCase()

        // Check if description or path includes search term
        if (titleMatch || description.includes(searchTermLower) || path.includes(searchTermLower)) {
          // If title matches, add all data, otherwise add only unique descriptions
          if (titleMatch || !filteredModal.some((obj) => obj.title === item.title && obj.data.description === subItem.description)) {
            filteredModal.push({ title: item.title, data: subItem })
          }
        }
      })
    })

    return filteredModal
  }

  // Event handler for input change
  const handleInputChange = (e) => {
    setSearchTerm(e.target.value)
  }
  const [modal, setModal] = useState(initialModal)
  const [searchTerm, setSearchTerm] = useState("")
  const router = useHistory()

  return (
    <div>
      <Dialog
        className="w-screen md:w-[70vh] h-screen md:h-[80vh]"
        visible={props.isShow}
        onHide={props.handleSeachToggle}
        header={
          <input
            type="text"
            autoFocus
            className="outline-none border-b-2 w-full"
            placeholder={translate.search}
            value={searchTerm}
            onChange={handleInputChange}
          />
        }
      >
        <ul className="divide-y-2  divide-dashed  ">
          {filterModal().map((item, index) => {
            if (index < 14)
              return (
                <li
                  key={index}
                  className="text-sm hover:bg-[#F5735C] rounded-md hover:text-white p-1 hover:cursor-pointer"
                  onClick={() => {
                    router.push(item.data.path)
                    props.handleSeachToggle()
                  }}
                >
                  <div>{translate.title}: {item.title}</div>
                  <div>{translate.description}: {item.data.description}</div>
                </li>
              )
          })}
        </ul>
      </Dialog>
    </div>
  )
}

export default HeaderSearch
