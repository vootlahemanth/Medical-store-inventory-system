// CO/FWD Mapping: CO1 Session 3 - Searching Techniques (Linear Search, Binary Search).
// File Comment: Syllabus algorithms file - CO1 Session 3 (Searching techniques).
// CO1 (Session 3): Linear Search implementation
// Used for unsorted/normal list search by medicine ID.
function linearSearch(arr, key) {
  for (let i = 0; i < arr.length; i += 1) {
    if (arr[i].id === key) {
      return i;
    }
  }
  return -1;
}

// CO1 (Session 3): Binary Search implementation
// Works on arrays sorted by ID.
function binarySearch(arr, key) {
  let low = 0;
  let high = arr.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);

    if (arr[mid].id === key) {
      return mid;
    }

    if (arr[mid].id < key) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1;
}


