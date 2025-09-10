import React from "react"
import { Route, Switch } from "react-router-dom"

const Detail = React.lazy(() => import("./detail"))
const View = React.lazy(() => import("./view"))
const BorrowList = ({ SESSION }) => {
  const { permission_view, permission_edit, permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      <Route path={`/borrow-list/:id`} render={(props) => <Detail {...props} {...SESSION} />} />
      <Route path={`/`} render={(props) => <View {...props} {...SESSION} />} />
    </Switch>
  )
}

export default BorrowList
