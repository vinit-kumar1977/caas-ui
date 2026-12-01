import React from "react";
import SelectBox from "./SelectBox";

const LookupField = (fieldProps) => {
  const isMultiLookup = fieldProps.type === "multi_lookup";

  return (
    <SelectBox 
      {...fieldProps} 
      isMulti={isMultiLookup || fieldProps.isMulti} 
    />
  );
};

export default LookupField;