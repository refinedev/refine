---
"@refinedev/graphql": patch
"@refinedev/nestjs-query": patch
---

fix: conditions of an `or` filter are sent as separate entries. #7723

The conditions of an `or` filter were put into one object. nestjs-query combines the fields of one object with AND, so an `or` on two fields only matched records that met both conditions, and an `or` on one field only kept its last condition. Each condition is now its own entry in the `or` array.

Fixes #7723
