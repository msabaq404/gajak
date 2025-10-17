'use client';

import { AppProgressBar as ProgressBar } from 'next-nprogress-bar';

const ProgressBarProvider = () => {
  return (
    <ProgressBar
      height="4px"
      color="#f97316"
      options={{ showSpinner: false }}
      shallowRouting
    />
  );
};

export default ProgressBarProvider;
