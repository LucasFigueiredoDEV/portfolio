import { Component } from 'react'

export default class AvatarErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return <div className="avatar-placeholder d-flex align-items-center justify-content-center text-center p-4 text-body-secondary">{this.props.message}</div>
    }
    return this.props.children
  }
}
