
export const trackingConfigs = {
  human: {
    type: "human",
    label: "Staff",
    markerStyle: "avatar",
    color: "#16a34a",
    icon: "👤",
    rotateMarker: false,

    fields: {
      id: "id",
      name: "name",
      latitude: "location.latitude",
      longitude: "location.longitude",
      avatar: "profile.avatar",
      status: "status",
      heading: "heading",
      speed: "speed",
    },

    popupFields: [
      "name",
      "status",
      "department",
      "speed",
    ],

    trail: {
      enabled: true,
      field: "history",
      color: "#16a34a",
      weight: 3,
    },
  },

  vehicle: {
    type: "vehicle",
    label: "Vehicle",
    markerStyle: "icon",
    color: "#2563eb",
    icon: "🚗",
    rotateMarker: false,

    fields: {
      id: "id",
      name: "vehicleNumber",
      latitude: "location.latitude",
      longitude: "location.longitude",
      avatar: "vehicleImage",
      status: "status",
      heading: "heading",
      speed: "speed",
    },

    popupFields: [
      "vehicleNumber",
      "status",
      "driver",
      "speed",
      "fuel",
    ],

    trail: {
      enabled: true,
      field: "history",
      color: "#2563eb",
      weight: 4,
    },
  },

  pet: {
    type: "pet",
    label: "Pet",
    markerStyle: "avatar",
    color: "#f59e0b",
    icon: "🐕",

    fields: {
      id: "id",
      name: "name",
      latitude: "location.latitude",
      longitude: "location.longitude",
      avatar: "photo",
      status: "status",
      heading: "heading",
      speed: "speed",
    },

    popupFields: [
      "name",
      "breed",
      "status",
      "owner",
    ],

    trail: {
      enabled: true,
      field: "history",
      color: "#f59e0b",
      weight: 3,
    },
  },

  asset: {
    type: "asset",
    label: "Asset",
    markerStyle: "icon",
    color: "#9333ea",
    icon: "📦",

    fields: {
      id: "id",
      name: "assetName",
      latitude: "location.latitude",
      longitude: "location.longitude",
      avatar: "image",
      status: "status",
      heading: "heading",
      speed: "speed",
    },

    popupFields: [
      "assetName",
      "status",
      "serialNumber",
      "assignedTo",
    ],

    trail: {
      enabled: false,
      field: "history",
      color: "#9333ea",
      weight: 3,
    },
  },

  delivery: {
    type: "delivery",
    label: "Delivery",
    markerStyle: "compact",
    color: "#ea580c",
    icon: "📦",

    fields: {
      id: "id",
      name: "deliveryNumber",
      latitude: "location.latitude",
      longitude: "location.longitude",
      avatar: "driver.avatar",
      status: "status",
      heading: "heading",
      speed: "speed",
    },

    popupFields: [
      "deliveryNumber",
      "status",
      "driver",
      "customer",
      "speed",
    ],

    trail: {
      enabled: true,
      field: "history",
      color: "#ea580c",
      weight: 3,
    },
  },
};
