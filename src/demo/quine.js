const lake = [
  "//            .           )",
  "//       *        /\\",
  "//               /  \\   .",
  "//              /_  _\\",
  "//                ||",
  "//    ~ ~ ~ ~ ~ ~ ~~ ~ ~ ~ ~ ~",
  "//    one pine on the island",
  "//    two when the wind dies",
  "",
  "console.log('const lake = [')",
  "for (const line of lake)",
  "  console.log('  ' + JSON.stringify(line) + ',')",
  "console.log(']')",
  "console.log(lake.join('\\n'))",
]
//            .           )
//       *        /\
//               /  \   .
//              /_  _\
//                ||
//    ~ ~ ~ ~ ~ ~ ~~ ~ ~ ~ ~ ~
//    one pine on the island
//    two when the wind dies

console.log('const lake = [')
for (const line of lake)
  console.log('  ' + JSON.stringify(line) + ',')
console.log(']')
console.log(lake.join('\n'))
