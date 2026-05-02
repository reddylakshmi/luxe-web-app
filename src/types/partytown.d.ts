declare module "@builder.io/partytown/react" {
  import type { FunctionComponent } from "react";

  export interface PartytownProps {
    debug?: boolean;
    forward?: string[];
    lib?: string;
    loadScriptsOnMainThread?: string[];
    resolveUrl?: (url: URL, location: Location, type: string) => URL | void;
  }

  export const Partytown: FunctionComponent<PartytownProps>;
}
