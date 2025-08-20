import { gql } from '@apollo/client';

export const GETUNIT_QUERY = gql`
  query GetAllUnits($search: SearchUnitInput) {
    getUnits(search: $search) {
      id
      name
      number
      createdDate
    }
  }
`;

export const DELETEUNIT_MUTATION = gql`
  mutation deleteUnit($id: Int!) {
    deleteUnit(id: $id) {
      number
      name
      createdDate
    }
  }
`;

export const CREATEUNIT_MUTATION = gql`
  mutation createUnit($createUnit: CreateUnitInput!) {
    createUnit(createUnit: $createUnit) {
      number
      name
      createdDate
    }
  }
`;

export const UPDATEUNIT_MUTATION = gql`
  mutation updateUnit($updateUnit: UpdateUnitInput!) {
    updateUnit(updateUnit: $updateUnit) {
      name
      number
      createdDate
    }
  }
`;
