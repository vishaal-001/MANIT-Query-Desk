export default function About() {
  return (
    <section className="our-team" style={{ textAlign: "center" }}>
      <div className="container">

        <div className="section-heading mb-4">
          <h4 style={{ fontSize: "28px", fontWeight: "700" }}>Team Members</h4>
        </div>

        <div
          className="d-flex flex-nowrap justify-content-center align-items-start gap-4"
          style={{ overflowX: "auto", paddingBottom: "20px" }}
        >

          {/* Member Card Template */}
          {[
            {
              name: "Tejas Ratnaparkhi",
              img: "https://media.licdn.com/dms/image/v2/D4D03AQGVPNMnvHd8IQ/profile-displayphoto-shrink_400_400/profile-displayphoto-shrink_400_400/0/1692361333446?e=1765411200&v=beta&t=0L2QhH-TbShkKM04IwxLpTCMLfOhXiWGjzOKxzfI_7Y"
            },
            {
              name: "Upkar Sisodiya",
              img: "https://media.licdn.com/dms/image/v2/D5603AQHQ8wDWNBqSjA/profile-displayphoto-shrink_400_400/profile-displayphoto-shrink_400_400/0/1713504072421?e=1765411200&v=beta&t=b3Bum54mOnHTfeiyAh-B66bixo2SQuexC5GyEj0UmgA"
            },
            {
              name: "Utkarsh Barade",
              img: "https://media.licdn.com/dms/image/v2/D4D03AQHsP_dpwKv_uw/profile-displayphoto-shrink_400_400/profile-displayphoto-shrink_400_400/0/1726471495728?e=1765411200&v=beta&t=tSdi283pouabxOqW2SL2m9FBnFM9gsgQ0AABcg6k73o"
            },
            {
              name: "Strot Jain",
              img: "https://media.licdn.com/dms/image/v2/D4E03AQF9nTY0zfyPEw/profile-displayphoto-scale_400_400/B4EZkOcvLZGUAk-/0/1756884041547?e=1765411200&v=beta&t=HPV0lIQbeDnAHyidXxFF_9Pt4kbpFCzheEFLRw5klzg"
            },
            {
              name: "Sapna Bharti",
              img: "https://i.ibb.co/TBFJ0SXN/Whats-App-Image-2025-11-19-at-10-34-04-711a4820.jpg"
            }
          ].map((member, idx) => (
            <div
              key={idx}
              style={{
                width: "200px",
                background: "#fff",
                padding: "10px",
                borderRadius: "12px",
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                transition: "0.3s",
              }}
              className="member-card"
            >
              <img
                src={member.img}
                alt={member.name}
                style={{
                  width: "100%",
                  height: "220px",
                  objectFit: "cover",
                  borderRadius: "10px"
                }}
              />

              <h4
                style={{
                  marginTop: "12px",
                  fontSize: "18px",
                  fontWeight: "600",
                  letterSpacing: "0.5px"
                }}
              >
                {member.name}
              </h4>
            </div>
          ))}

        </div>
      </div>

      {/* Hover effect */}
      <style>{`
        .member-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 6px 18px rgba(0,0,0,0.15);
        }
      `}</style>
    </section>
  );
}
