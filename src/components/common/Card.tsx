// // src/components/common/Card.jsx (Ya jahan bhi tumne isko rakha hai)

// import React from 'react';
// import styled from 'styled-components';

// const Card = ({ role }) => {
//   return (
//     <StyledWrapper>
//       <div className="card">
//         <p className="heading">
//           {role.name}
//         </p>
//         <p className="truncate text-white/80" title={role.desc}>
//           {role.type} Role
//         </p>
//         <p>
//           {role.users} Users
//         </p>
//       </div>
//     </StyledWrapper>
//   );
// }

// const StyledWrapper = styled.div`
//   .card {
//     position: relative;
//     width: 190px;
//     height: 254px;
//     background-color: #000;
//     display: flex;
//     flex-direction: column;
//     justify-content: end;
//     padding: 12px;
//     gap: 12px;
//     border-radius: 8px;
//     cursor: pointer;
//     color: white;
//   }

//   .card::before {
//     content: '';
//     position: absolute;
//     inset: 0;
//     left: -5px;
//     margin: auto;
//     width: 200px;
//     height: 264px;
//     border-radius: 10px;
//     background: linear-gradient(-45deg, #e81cff 0%, #40c9ff 100% );
//     z-index: -10;
//     pointer-events: none;
//     transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
//   }

//   .card::after {
//     content: "";
//     z-index: -1;
//     position: absolute;
//     inset: 0;
//     background: linear-gradient(-45deg, #fc00ff 0%, #00dbde 100% );
//     transform: translate3d(0, 0, 0) scale(0.95);
//     filter: blur(20px);
//   }

//   .heading {
//     font-size: 20px;
//     text-transform: capitalize;
//     font-weight: 700;
//   }

//   .card p:not(.heading) {
//     font-size: 14px;
//   }

//   .card p:last-child {
//     color: #e81cff;
//     font-weight: 600;
//   }

//   .card:hover::after {
//     filter: blur(30px);
//   }

//   .card:hover::before {
//     transform: rotate(-90deg) scaleX(1.34) scaleY(0.77);
//   }
// `;

// export default Card;

import React from 'react';
import styled from 'styled-components';

const Card = ({ children }) => {
  return (
    <StyledWrapper>
      <div className="card-container group/card">
        <div className="card-inner">
          {children}
        </div>
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  isolation: isolate;

  .card-container {
    position: relative;
    width: 250px;
    height: 330px;
    cursor: pointer;
  }

  .card-inner {
    position: absolute;
    inset: 0;
    background-color: var(--card);
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    z-index: 2;
    /* Ek light border taaki white mode mein card clear dikhe */
    border: 1px solid var(--border);
  }

  .card-container::before {
    content: '';
    position: absolute;
    inset: -4px;
    border-radius: 16px;
    background: linear-gradient(-45deg, var(--primary) 0%, #10b981 100% );
    z-index: 1;
    transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }


  .card-container:hover::before {
    transform: rotate(-90deg) scaleX(1.34) scaleY(0.77);
  }
`;

export default Card;