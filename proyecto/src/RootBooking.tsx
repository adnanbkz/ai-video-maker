import React from "react";
import { Composition } from "remotion";
import { BookingReel, BookingThumb, END } from "./booking/BookingReel";
export const Root: React.FC = () => (
  <>
    <Composition id="Booking" component={BookingReel} durationInFrames={Math.ceil(END * 30)} fps={30} width={1080} height={1920} defaultProps={{ withAudio: false }} />
    <Composition id="BookingThumb" component={BookingThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
