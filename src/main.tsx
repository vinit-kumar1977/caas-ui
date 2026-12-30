import { createRoot } from 'react-dom/client'
import './index.css'
import Router from './routes/AppRouter'
import { CommonProvider } from './context/CommonContext'
import { Toaster } from 'sonner'
import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from './context/ThemeContext'
// import { SheetProvider } from './context/SheetContext'

import { Provider } from 'react-redux'
import { store } from '@/redux/store'
import { AttachmentProvider } from './components/attachmentModal/useAttachments'
import AttachmentModal from './components/attachmentModal/AttachmentModal'
import { notify } from './components/Notify'

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (
        query.meta?.showErrorNotification &&
        error?.response?.status === 422
      ) {
        notify({
          type: "error",
          message:
            error?.response?.data?.error || "Something went wrong",
        });
      }
    },
  }),

  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 30,
      refetchOnReconnect: true,
    },
  },
});

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <ThemeProvider defaultTheme="light">
      {/* <SheetProvider> */}
        <CommonProvider>
          <AttachmentProvider>
            <QueryClientProvider client={queryClient}>
              <Toaster
                position="top-right"
                expand={true}
                richColors
                closeButton
                toastOptions={{
                  className: 'shadow-lg border-0 rounded-xl',
                  style: {
                    fontFamily: 'inherit',
                  },
                }}
              />
              <Router />
              <AttachmentModal />
            </QueryClientProvider>
          </AttachmentProvider>
        </CommonProvider>
      {/* </SheetProvider> */}
    </ThemeProvider>
  </Provider>,
)