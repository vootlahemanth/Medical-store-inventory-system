// CO/FWD Mapping: CO1 Session 4 - Bubble Sort Analysis and Implementation.
// File Comment: Syllabus algorithms file - CO1 Session 4 (Bubble Sort technique).
// CO1 (Session 4): Bubble Sort implementation
// Sorts medicine objects by price (ascending).
function bubbleSort(arr) {
  const list = [...arr];

  for (let i = 0; i < list.length - 1; i += 1) {
    for (let j = 0; j < list.length - i - 1; j += 1) {
      if (list[j].price > list[j + 1].price) {
        const temp = list[j];
        list[j] = list[j + 1];
        list[j + 1] = temp;
      }
    }
  }

  return list;
}


