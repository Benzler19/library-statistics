import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Book = ({ SESSION }) => {
  const { permission_view, permission_manage } = SESSION.PERMISSION
  return (
    <Switch>
      <Route path={`/`} render={props => <View {...props} {...SESSION} />} />
    </Switch>
  )
}

export default Book