export const getFirstAndLastName = (fullName) => {
  if (!fullName || typeof fullName !== "string") {
    return fullName || "";
  }

  const nameParts = fullName
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);

  if (nameParts.length === 0) {
    return "";
  }

  if (nameParts.length === 1) {
    return nameParts[0];
  }

  // Return first name and last name
  return `${nameParts[0]} ${nameParts[nameParts.length - 1]}`;
};

export const getFirstNameOnly = (fullName) => {
  if (!fullName || typeof fullName !== "string") {
    return fullName || "";
  }

  const nameParts = fullName
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  return nameParts[0] || "";
};
