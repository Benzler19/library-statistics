import React from 'react'
import { Route, Switch } from 'react-router-dom'

const Detail = React.lazy(() => import('./detail'))
const View = React.lazy(() => import('./view'))
const Book = ({ SESSION }) => {
  const { permission_view, permission_manage } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1 ? <Route path={`/book/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null} 
      {permission_view === 1 ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null} 
    </Switch>
  )
}

export default Book