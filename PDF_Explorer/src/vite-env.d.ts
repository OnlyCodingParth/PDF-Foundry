/// <reference types="vite/client" />
import type * as React from "react"

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "pdf-foundry-footer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { "data-base"?: string }, HTMLElement>;
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "pdf-foundry-footer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { "data-base"?: string }, HTMLElement>;
    }
  }
}
