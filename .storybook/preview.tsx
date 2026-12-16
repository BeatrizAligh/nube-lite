import type { Preview } from '@storybook/react-vite'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { MemoryRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import '../src/index.css'

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

const preview: Preview = {
  globalTypes: {
    tema: {
      description: 'Tema de Nube Lite',
      toolbar: {
        title: 'Tema',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Claro' },
          { value: 'dark', title: 'Oscuro' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { tema: 'light' },
  decorators: [
    (Story, context) => {
      const dark = context.globals.tema === 'dark'
      document.documentElement.classList.toggle('dark', dark)
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
      return (
        <QueryClientProvider client={queryClient}>
          <MotionConfig reducedMotion="user">
            <MemoryRouter>
              <div className="bg-blanco p-8 text-tinta">
                <Story />
              </div>
              <Toaster position="bottom-center" />
            </MemoryRouter>
          </MotionConfig>
        </QueryClientProvider>
      )
    },
  ],
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true },
  },
}

export default preview
