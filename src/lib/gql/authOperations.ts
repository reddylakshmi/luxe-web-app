export const LOGIN_MUTATION = `
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      user {
        id
        email
        firstName
        lastName
        tier
        points
        phone
        address {
          line1
          city
          state
          zip
          country
        }
        orders {
          id
          date
          status
          totalCents
          itemCount
          items
        }
        createdAt
      }
      token
      error
    }
  }
`;

export const REGISTER_MUTATION = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      user {
        id
        email
        firstName
        lastName
        tier
        points
        createdAt
      }
      token
      error
    }
  }
`;

export const GET_ME_QUERY = `
  query Me {
    me {
      id
      email
      firstName
      lastName
      tier
      points
      phone
      address {
        line1
        city
        state
        zip
        country
      }
      orders {
        id
        date
        status
        totalCents
        itemCount
        items
      }
      createdAt
    }
  }
`;
