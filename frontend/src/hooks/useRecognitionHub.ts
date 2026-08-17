import { useEffect, useRef } from 'react'
import * as signalR from '@microsoft/signalr'
import type { Shoutout } from '../types'

export function useRecognitionHub(onNewShoutout: (shoutout: Shoutout) => void) {
  const connectionRef = useRef<signalR.HubConnection | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('sp_token')
    if (!token) return

    const connection = new signalR.HubConnectionBuilder()
      .withUrl('/hubs/recognition', {
        accessTokenFactory: () => token
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build()

    connection.on('NewShoutout', (shoutout: Shoutout) => {
      onNewShoutout(shoutout)
    })

    connection.start().catch(err => console.error('SignalR error:', err))
    connectionRef.current = connection

    return () => {
      connection.stop()
    }
  }, [onNewShoutout])

  return connectionRef
}
