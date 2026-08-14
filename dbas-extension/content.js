console.log("DBAS extension loaded.");

window.addEventListener("DBAS_GET_DEVICE_ID", () => {
  console.log("DBAS: Device ID requested by React.");

  chrome.runtime.sendMessage(
    {
      type: "GET_DEVICE_ID",
    },
    (response) => {
      if (chrome.runtime.lastError) {
        console.error(
          "DBAS extension error:",
          chrome.runtime.lastError.message
        );

        window.dispatchEvent(
          new CustomEvent("DBAS_DEVICE_ID_RESPONSE", {
            detail: {
              success: false,
              error: chrome.runtime.lastError.message,
            },
          })
        );

        return;
      }

      console.log("DBAS device response:", response);

      window.dispatchEvent(
        new CustomEvent("DBAS_DEVICE_ID_RESPONSE", {
          detail: response,
        })
      );
    }
  );
});